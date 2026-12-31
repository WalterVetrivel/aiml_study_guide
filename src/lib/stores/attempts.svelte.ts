/** The quizzes that the reader has finished, newest first. They stay in this browser. */
import { topicById } from '#lib/data/nav';
import { changed } from './changes';
import { readSaved, writeSaved } from './saved';

const KEY = 'quiz-attempts';
/** Older attempts are dropped */
export const LIMIT = 200;

export interface Attempt {
	/** A topic id such as "t05", "unit-1" to "unit-5", or "custom" */
	quiz: string;
	/** The units of a custom quiz */
	units?: number[];
	/** Right answers and questions for each topic, in unit and custom quizzes */
	parts?: Record<string, [right: number, questions: number]>;
	score: number;
	total: number;
	/** When it was finished, in milliseconds */
	at: number;
}

const isAttempt = (a: Partial<Attempt> | null): a is Attempt =>
	typeof a?.quiz === 'string' &&
	[a.score, a.total, a.at].every(Number.isFinite) &&
	a.total! > 0 &&
	a.score! >= 0 &&
	a.score! <= a.total! &&
	(a.units === undefined || (Array.isArray(a.units) && a.units.every(Number.isInteger)));

const isPart = (part: unknown) =>
	Array.isArray(part) &&
	part.length === 2 &&
	part.every(Number.isInteger) &&
	part[0] >= 0 &&
	part[0] <= part[1];

function toParts(saved: unknown): Attempt['parts'] {
	if (typeof saved !== 'object' || !saved) return;
	const parts = Object.entries(saved).filter(([id, part]) => topicById(id) && isPart(part));
	return parts.length ? Object.fromEntries(parts) : undefined;
}

/** Checks what was saved, and leaves out anything that is not an attempt */
export const toAttempts = (saved: unknown): Attempt[] =>
	!Array.isArray(saved)
		? []
		: saved.filter(isAttempt).map(({ quiz, units, parts, score, total, at }) => {
				const clean = toParts(parts);
				return {
					quiz,
					...(units && { units }),
					...(clean && { parts: clean }),
					score,
					total,
					at
				};
			});

/** The attempt with the highest share of right answers */
export const best = (list: readonly Attempt[]): Attempt | undefined =>
	list.reduce<Attempt | undefined>(
		(top, a) => (top && top.score / top.total >= a.score / a.total ? top : a),
		undefined
	);

export function attemptName({ quiz, units = [] }: Attempt): string {
	if (quiz === 'custom')
		return `Custom quiz: ${units.length === 1 ? 'Unit' : 'Units'} ${units.join(', ')}`;
	const unit = /^unit-(\d)$/.exec(quiz)?.[1];
	return unit ? `Unit ${unit} quiz` : (topicById(quiz)?.title ?? 'Topic quiz');
}

const date = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
export const attemptDate = (a: Attempt) => date.format(a.at);

class Attempts {
	list = $state.raw<Attempt[]>([]);

	/** Called when the page has hydrated, because the built page cannot know this */
	load() {
		this.list = toAttempts(readSaved(KEY));
	}

	of(quiz: string) {
		return this.list.filter((a) => a.quiz === quiz);
	}

	add(attempt: Omit<Attempt, 'at'>) {
		// Read again first: another tab may have added one
		this.load();
		this.list = [{ ...attempt, at: Date.now() }, ...this.list].slice(0, LIMIT);
		writeSaved(KEY, this.list);
		changed('scores');
	}

	clear() {
		writeSaved(KEY, undefined);
		this.list = [];
	}
}

export const attempts = new Attempts();
