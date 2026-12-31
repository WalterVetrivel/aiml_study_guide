/** Puts the progress of two browsers together, and keeps the best of both */
import { LIMIT, type Attempt } from './attempts.svelte';
import type { StarCount, toProgress } from './games.svelte';
import type { Saved } from './study.svelte';

export interface Everything {
	study: Saved;
	attempts: Attempt[];
	games: ReturnType<typeof toProgress>;
}

/** `a` is the browser in use: its last game and its sound choice stay */
export function merge(a: Everything, b: Everything): Everything {
	const topics = { ...a.study.topics };
	for (const [id, theirs] of Object.entries(b.study.topics)) {
		const mine = topics[id];
		const best = mine && mine.score / mine.total >= theirs.score / theirs.total ? mine : theirs;
		const cleared = Math.min(mine?.cleared ?? Infinity, theirs.cleared ?? Infinity);
		topics[id] = { score: best.score, total: best.total };
		if (cleared < Infinity) topics[id].cleared = cleared;
		if (mine?.improved || theirs.improved) topics[id].improved = true;
	}

	const earned = { ...a.study.earned };
	for (const [id, at] of Object.entries(b.study.earned))
		earned[id] = Math.min(earned[id] ?? Infinity, at);

	const key = ({ quiz, at }: Attempt) => `${quiz} ${at}`;
	const mine = new Set(a.attempts.map(key));

	const stars = { ...a.games.stars };
	for (const [id, list] of Object.entries(b.games.stars) as [keyof typeof stars, StarCount[]][])
		stars[id] = list.map((n, i) => Math.max(n, stars[id]?.[i] ?? 0) as StarCount);

	return {
		study: {
			version: 1,
			topics,
			visited: [...new Set([...b.study.visited, ...a.study.visited])],
			earned,
			pats: Math.max(a.study.pats, b.study.pats),
			quizzes: [...new Set([...a.study.quizzes, ...b.study.quizzes])]
		},
		attempts: [...a.attempts, ...b.attempts.filter((x) => !mine.has(key(x)))]
			.sort((x, y) => y.at - x.at)
			.slice(0, LIMIT),
		games: {
			version: 1,
			stars,
			last: a.games.last ?? b.games.last,
			sound: a.games.sound
		}
	};
}
