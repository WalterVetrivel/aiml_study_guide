/** How many quiz questions each unit has. Read when the site is built. */
import type { QuizQuestion } from '#lib/components/quiz/types';
import { units } from './nav';

const files = import.meta.glob<QuizQuestion[]>('/src/routes/unit-*/*/quiz.ts', {
	import: 'quiz',
	eager: true
});

/** The counts, in unit order */
export const questionCounts = () =>
	units.map((unit) =>
		Object.entries(files)
			.filter(([path]) => path.startsWith(`/src/routes/${unit.slug}/`))
			.reduce((n, [, quiz]) => n + quiz.length, 0)
	);
