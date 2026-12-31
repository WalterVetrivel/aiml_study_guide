/**
 * Progress that the reader brings from the old address of the site. A page there
 * (scripts/make-redirects.mjs) puts it after the # of a link, so it is never sent to a
 * server, and static/theme-init.js takes it out of the address and keeps it for this tab.
 *
 * Anyone can write such a link, so everything in it is checked, and it is added only
 * when the reader agrees.
 */
import { toAttempts } from './attempts.svelte';
import { toProgress } from './games.svelte';
import { merge, type Everything } from './merge';
import { toPlace } from './reading.svelte';
import { readSaved, writeSaved } from './saved';
import { toName } from './student.svelte';
import { toStudy } from './study.svelte';

const KEY = 'moved';

interface Moved extends Everything {
	name: string;
	/** The topic to continue, as it was saved */
	place: unknown;
}

const everything = (get: (key: string) => unknown): Everything => ({
	study: toStudy(get('study')),
	attempts: toAttempts(get('quiz-attempts')),
	games: toProgress(get('games'))
});

/** Checks what came with the link. Nothing if there is no progress in it. */
export function toMoved(text: string | null): Moved | undefined {
	let saved: unknown;
	try {
		saved = JSON.parse(decodeURIComponent(text ?? ''));
	} catch {
		return;
	}
	if (typeof saved !== 'object' || !saved) return;
	const get = (key: string) => (saved as Record<string, unknown>)[key];
	const place = get('last-topic');
	const moved = {
		...everything(get),
		name: toName(get('name')),
		place: toPlace(place) ? place : undefined
	};
	return moved.name || contents(moved).length ? moved : undefined;
}

const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** What it holds, in words */
export function contents({ study, attempts, games }: Everything): string[] {
	const topics = Object.values(study.topics).filter((topic) => topic.cleared).length;
	const achievements = Object.keys(study.earned).length;
	const stars = Object.values(games.stars)
		.flat()
		.reduce<number>((sum, n) => sum + n, 0);
	return [
		topics && count(topics, 'topic cleared', 'topics cleared'),
		attempts.length && count(attempts.length, 'finished quiz', 'finished quizzes'),
		achievements && count(achievements, 'achievement'),
		stars && count(stars, 'game star')
	].filter((x) => typeof x === 'string');
}

export function readMoved(): Moved | undefined {
	try {
		return toMoved(sessionStorage.getItem(KEY));
	} catch {
		return;
	}
}

export function forgetMoved() {
	try {
		sessionStorage.removeItem(KEY);
	} catch {
		// Nothing was kept
	}
}

/** Adds it to what this browser has. The stores must load again after this. */
export function addMoved(moved: Moved) {
	const { study, attempts, games } = merge(everything(readSaved), moved);
	writeSaved('study', study);
	writeSaved('quiz-attempts', attempts);
	writeSaved('games', games);
	if (moved.name && !toName(readSaved('name'))) writeSaved('name', moved.name);
	if (moved.place && !readSaved('last-topic')) writeSaved('last-topic', moved.place);
	forgetMoved();
}
