/** The questions of the topic quizzes, for the unit quizzes and the custom quiz. A unit is loaded when it is chosen. */
import { topicPath, topicsForUnit } from '#lib/data/nav';
import { href } from '#lib/paths';
import type { QuizQuestion } from './types';

const files = import.meta.glob<QuizQuestion[]>('/src/routes/unit-*/*/quiz.ts', { import: 'quiz' });

export interface BankQuestion extends QuizQuestion {
	unit: number;
}

async function unitQuestions(unit: number): Promise<BankQuestion[]> {
	const quizzes = await Promise.all(
		topicsForUnit(unit).map(async (topic) => {
			const path = topicPath(topic);
			const quiz = (await files[`/src/routes${path}/quiz.ts`]?.()) ?? [];
			return quiz.map((q) => ({
				...q,
				unit,
				topic: topic.id,
				// A topic page links to a section on itself; here the link needs the whole address
				section: q.section && `${href(path)}${q.section}`
			}));
		})
	);
	return quizzes.flat();
}

export async function loadBank(units: number[]): Promise<Map<number, BankQuestion[]>> {
	return new Map(
		await Promise.all(units.map(async (unit) => [unit, await unitQuestions(unit)] as const))
	);
}
