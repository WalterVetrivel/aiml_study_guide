/**
 * How far the reader is in the whole guide: topics cleared, pages opened and
 * achievements won. It stays in this browser. The quiz scores and the stars of the
 * games have their own stores, and this one reads them.
 */
import {
	achievementById,
	achievements,
	isClear,
	type Achievement,
	type Facts
} from '#lib/data/achievements';
import { topicById, topics } from '#lib/data/nav';
import { isSitePage } from '#lib/data/sitePages';
import { games } from '#lib/games/games';
import { attempts, type Attempt } from './attempts.svelte';
import { changed } from './changes';
import { progress } from './games.svelte';
import { readSaved, writeSaved } from './saved';

const KEY = 'study';

interface TopicRecord {
	/** The best attempt */
	score: number;
	total: number;
	/** When the topic was cleared first, in milliseconds */
	cleared?: number;
	/** It was cleared after a lower score */
	improved?: boolean;
}

export interface Saved {
	version: 1;
	topics: Record<string, TopicRecord>;
	/** The paths of the pages, in the order of the first visit */
	visited: string[];
	/** When each achievement was won. It is never taken back. */
	earned: Record<string, number>;
	pats: number;
	/** Unit quizzes cleared, and "custom" for one with every unit */
	quizzes: string[];
}

const isObject = (x: unknown): x is Record<string, unknown> =>
	typeof x === 'object' && !!x && !Array.isArray(x);
const strings = (x: unknown) =>
	Array.isArray(x) ? [...new Set(x.filter((v) => typeof v === 'string'))] : [];

/** Checks what was saved, and leaves out anything that does not fit the guide */
export function toStudy(saved: unknown): Saved {
	const s = isObject(saved) ? saved : {};
	const clean: Saved = {
		version: 1,
		topics: {},
		visited: strings(s.visited).filter(isSitePage),
		earned: {},
		pats: Number.isInteger(s.pats) && (s.pats as number) > 0 ? (s.pats as number) : 0,
		quizzes: strings(s.quizzes)
	};
	if (isObject(s.topics))
		for (const [id, record] of Object.entries(s.topics)) {
			if (!topicById(id) || !isObject(record)) continue;
			const { score, total, cleared, improved } = record;
			if (!Number.isFinite(score) || !Number.isFinite(total)) continue;
			if ((total as number) <= 0 || (score as number) < 0 || score! > total!) continue;
			clean.topics[id] = { score: score as number, total: total as number };
			if (Number.isFinite(cleared)) clean.topics[id].cleared = cleared as number;
			if (improved === true) clean.topics[id].improved = true;
		}
	if (isObject(s.earned))
		for (const [id, at] of Object.entries(s.earned))
			if (achievementById(id) && Number.isFinite(at)) clean.earned[id] = at as number;
	return clean;
}

/** Adds finished quizzes, given newest first. Adding the same ones again changes nothing. */
export function withAttempts(saved: Saved, list: readonly Attempt[]): Saved {
	const next = { ...saved, topics: { ...saved.topics } };
	const quizzes = [...saved.quizzes];
	for (const { quiz, units, score, total, at } of list.toReversed()) {
		const clear = isClear(score, total);
		if (clear && /^unit-\d$/.test(quiz)) quizzes.push(quiz);
		if (clear && quiz === 'custom' && units?.length === 5) quizzes.push('custom');
		if (!topicById(quiz)) continue;
		const before = next.topics[quiz];
		const better = !before || score / total > before.score / before.total;
		const now: TopicRecord = { ...before, ...(better ? { score, total } : before) };
		if (clear && !before?.cleared) {
			now.cleared = at;
			if (before) now.improved = true;
		}
		next.topics[quiz] = now;
	}
	next.quizzes = strings(quizzes);
	return next;
}

export type TopicState = 'new' | 'open' | 'cleared';

class Study {
	#saved = $state.raw(toStudy(null));
	/** False until the page has hydrated, because the built page cannot know what was saved */
	ready = $state(false);
	/** Achievements that the reader has not been told about yet */
	news = $state.raw<Achievement[]>([]);

	load() {
		this.#saved = toStudy(readSaved(KEY));
		this.ready = true;
	}

	/** Another tab may have changed it. Where nothing can be saved, it lasts until the page closes. */
	#change(change: (saved: Saved) => Saved) {
		const stored = readSaved(KEY);
		const now = stored ? toStudy(stored) : this.#saved;
		const next = change(now);
		if (stored && JSON.stringify(next) === JSON.stringify(now)) return;
		this.#saved = next;
		writeSaved(KEY, next);
		const scores = ({ topics, earned, quizzes }: Saved) =>
			JSON.stringify([topics, earned, quizzes]);
		changed(scores(next) === scores(now) ? 'pages' : 'scores');
	}

	visit(path: string | null) {
		if (!path || !isSitePage(path) || this.visited.has(path)) return;
		this.#change((s) => ({ ...s, visited: [...new Set([...s.visited, path])] }));
	}

	pat() {
		this.#change((s) => ({ ...s, pats: s.pats + 1 }));
	}

	/** Takes in new scores, and gives out what they and everything else have earned */
	update(list: readonly Attempt[]) {
		this.#change((s) => withAttempts(s, list));
		const won = achievements.filter((a) => {
			if (this.#saved.earned[a.id]) return false;
			const [done, needed] = a.count(this.facts);
			return done >= needed;
		});
		if (!won.length) return;
		const at = Date.now();
		this.#change((s) => ({
			...s,
			earned: { ...Object.fromEntries(won.map((a) => [a.id, at])), ...s.earned }
		}));
		this.news = [...this.news, ...won];
	}

	readonly visited = $derived(new Set(this.#saved.visited));
	readonly cleared = $derived(
		new Set(topics.filter(({ id }) => this.#saved.topics[id]?.cleared).map(({ id }) => id))
	);

	readonly facts: Facts = $derived.by(() => {
		const records = Object.entries(this.#saved.topics);
		const badges = games.filter((game) => game.levels);
		return {
			cleared: this.cleared,
			perfect: new Set(records.filter(([, r]) => r.score === r.total).map(([id]) => id)),
			improved: new Set(records.filter(([, r]) => r.improved).map(([id]) => id)),
			unitQuizzes: new Set(this.#saved.quizzes.filter((quiz) => quiz !== 'custom')),
			mixed: this.#saved.quizzes.includes('custom'),
			visited: this.visited,
			badges: badges.filter((game) => progress.hasBadge(game.id)).length,
			allBadges: badges.length,
			pats: this.#saved.pats
		};
	});

	topic(id: string): TopicRecord | undefined {
		return this.#saved.topics[id];
	}

	/** The page that was opened first most recently: the mascot stands on its tile */
	get newestPage() {
		return this.#saved.visited.at(-1);
	}

	/** When it was won, in milliseconds */
	earned(id: string): number | undefined {
		return this.#saved.earned[id];
	}

	get earnedCount() {
		return Object.keys(this.#saved.earned).length;
	}

	/** The first topic that is not cleared, in the order of the guide */
	get next() {
		return topics.find(({ id, status }) => status === 'ready' && !this.cleared.has(id));
	}

	/** Everything, with the scores and stars it is made from. Otherwise they would bring it back. */
	clear() {
		attempts.clear();
		progress.clear();
		writeSaved(KEY, undefined);
		this.#saved = toStudy(null);
		this.news = [];
	}
}

export const study = new Study();
