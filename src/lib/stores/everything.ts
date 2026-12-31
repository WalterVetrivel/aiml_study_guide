/** All the progress in this browser, in one piece */
import { attempts, toAttempts } from './attempts.svelte';
import { progress, toProgress } from './games.svelte';
import type { Everything } from './merge';
import { reading } from './reading.svelte';
import { readSaved, writeSaved } from './saved';
import { study, toStudy } from './study.svelte';

/** Checks everything that `get` finds under the names that this browser uses */
export const everything = (get: (key: string) => unknown = readSaved): Everything => ({
	study: toStudy(get('study')),
	attempts: toAttempts(get('quiz-attempts')),
	games: toProgress(get('games'))
});

/** Replaces it. Nothing given removes it, with the topic to continue. */
export function replaceEverything(by: Everything | undefined) {
	writeSaved('study', by?.study);
	writeSaved('quiz-attempts', by?.attempts);
	writeSaved('games', by?.games);
	if (!by) writeSaved('last-topic', undefined);
	study.load();
	attempts.load();
	progress.load();
	reading.load();
}

/** Something that its owner would miss. Pages that were opened are not. */
export const isWorthAsking = ({ study, attempts, games }: Everything) =>
	attempts.length > 0 ||
	Object.values(study.topics).some((topic) => topic.cleared) ||
	Object.values(games.stars).some((stars) => stars.some(Boolean));
