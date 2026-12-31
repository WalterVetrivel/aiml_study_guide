/** The students on the dashboard, and what it works out from their records */
import { batchesOn, toPlace, type Place } from '#lib/account/college';
import { isClear } from '#lib/data/achievements';
import { topics } from '#lib/data/nav';
import type { GameId } from '#lib/games/games';
import type { Everything } from '#lib/stores/merge';
import { fromSheet, type Sheet } from '#lib/stores/sync.svelte';

const DAY = 864e5;
/** Whole days since a time, and none if the clock of the student is ahead */
export const daysSince = (at: number) => Math.max(0, Math.floor((Date.now() - at) / DAY));

export interface Student extends Place {
	id: string;
	name: string;
	email: string;
	attempts: Everything['attempts'];
	study: Everything['study'];
	stars: Everything['games']['stars'];
	/** The games that the student has won a level of */
	plays: Partial<Record<GameId, true>>;
}

/** Checks a record. Values that do not fit the guide are left out, because a student can change them. */
export function toStudent(
	id: string,
	record: Sheet & Record<string, unknown>
): Student | undefined {
	const { name, email } = record;
	const place = toPlace(record);
	if (!place || typeof name !== 'string' || typeof email !== 'string') return;
	const { attempts, study, games } = fromSheet(record);
	const played = Object.entries(games.stars).filter(([, stars]) => stars.some(Boolean));
	return {
		...{ id, name, email, ...place, study },
		// Newest first, and nothing from the future
		attempts: attempts.filter((a) => a.at <= Date.now() + DAY).sort((a, b) => b.at - a.at),
		stars: games.stars,
		plays: Object.fromEntries(played.map(([game]) => [game, true]))
	};
}

/** The first batch that could use the guide */
const FIRST = 2023;
/** The batches that can have records: those at the college, and graduated ones. Newest first. */
export const allBatches = batchesOn(new Date()).concat(
	Array.from({ length: 10 }, (_, i) => batchesOn(new Date())[3] - 1 - i).filter((b) => b >= FIRST)
);
/** The batch that has the subject now, in its second year */
export const courseBatch = batchesOn(new Date())[1];

/** One line of a table for a spreadsheet. Text cannot become a formula there, whatever a name holds. */
export const toRow = (cells: (string | number)[]) =>
	cells
		.map((cell) =>
			typeof cell === 'number'
				? cell
				: cell.replace(/[\t\r\n]+/g, ' ').replace(/^(?=\s*[=+\-@])/, "'")
		)
		.join('\t');

export const groupOf = (s: Student) => `${s.dept} ${s.section}`;
/** Days since the last quiz. Visits are not tracked. The attempts are newest first. */
export const lastQuiz = (s: Student) => (s.attempts.length ? daysSince(s.attempts[0].at) : 999);
export const isQuiet = (s: Student) => lastQuiz(s) >= 14;
export const clearedCount = (s: Student) =>
	Object.values(s.study.topics).filter((t) => t.cleared).length;
export const earnedCount = (s: Student) => Object.keys(s.study.earned).length;
export const mean = (list: number[]) =>
	list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0;
/** The average of the best score in each topic quiz, from 0 to 1 */
export const averageBest = (s: Student) => {
	const t = Object.values(s.study.topics);
	return t.length ? mean(t.map((x) => x.score / x.total)) : undefined;
};
export { ENOUGH_TOPICS, topicStrength } from '#lib/data/strength';

/** The share of right answers in every topic quiz, from 0 to 1 */
export const averageAll = (s: Student) => {
	const tries = s.attempts.filter((a) => s.study.topics[a.quiz]);
	return tries.length
		? tries.reduce((n, a) => n + a.score, 0) / tries.reduce((n, a) => n + a.total, 0)
		: 0;
};
/** Topics that two or more attempts have not cleared */
export const stuckOn = (s: Student) =>
	topics.filter(
		(t) =>
			s.study.topics[t.id] &&
			!s.study.topics[t.id].cleared &&
			s.attempts.filter((a) => a.quiz === t.id).length > 1
	);
/** Took a few quizzes, and about half of the answers are wrong, or three topics do not clear */
export const isStruggling = (s: Student) =>
	Object.keys(s.study.topics).length >= 3 && (averageAll(s) < 0.55 || stuckOn(s).length >= 3);
/** An average best score of 85% or more, on more topics than most of the group */
export const isTop = (s: Student, usual: number) =>
	clearedCount(s) >= Math.max(3, usual) && (averageBest(s) ?? 0) >= 0.85;
export const ago = (days: number) =>
	days <= 0 ? 'Today' : days === 1 ? 'Yesterday' : days > 900 ? 'No quiz yet' : `${days} days ago`;
export const pct = (x: number | undefined) => (x === undefined ? '–' : `${Math.round(x * 100)}%`);
export { isClear };
