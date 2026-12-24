import { describe, expect, it } from 'vitest';
import { mulberry32 } from '#lib/viz/core/random';
import { grade } from './grade';
import { pickQuestions, CUSTOM_LENGTHS, share, shuffleOptions } from './pick';
import type { QuizQuestion } from './types';

const files = import.meta.glob<QuizQuestion[]>('/src/routes/unit-*/*/quiz.ts', {
	import: 'quiz',
	eager: true
});
const bankFor = (units: number[]) =>
	new Map(
		units.map((unit) => [
			unit,
			Object.entries(files)
				.filter(([path]) => path.includes(`/unit-${unit}/`))
				.flatMap(([, quiz]) => quiz)
		])
	);
const all = [...bankFor([1, 2, 3, 4, 5]).values()].flat();

/** The options, or the order of the steps, that a right answer names */
const rightAnswer = (q: QuizQuestion) => {
	const names = [q.answer].flat().map((i) => q.options?.[i]);
	return q.type === 'order' ? names : names.sort();
};

describe('share', () => {
	it('gives each unit the same number of questions', () => {
		expect(share([1, 3], 20).map((s) => s.count)).toEqual([10, 10]);
	});

	it('gives the extra questions to the first units', () => {
		expect(share([1, 2, 4], 20)).toEqual([
			{ unit: 1, count: 7 },
			{ unit: 2, count: 7 },
			{ unit: 4, count: 6 }
		]);
	});
});

describe('pickQuestions', () => {
	const choices = [[1], [2], [3], [4], [5], [1, 2, 3], [2, 4], [1, 2, 3, 4, 5]];

	it.each(CUSTOM_LENGTHS)('makes a quiz of %i questions without repeats', (total) => {
		// A quiz of 100 needs two units, and the page does not offer it for one
		for (const units of choices.filter((c) => total < 100 || c.length > 1)) {
			const quiz = pickQuestions(bankFor(units), total, mulberry32(total));
			expect(quiz).toHaveLength(total);
			expect(new Set(quiz.map((q) => q.id)).size).toBe(total);
			for (const { unit, count } of share(units, total)) {
				const ids = new Set(
					bankFor([unit])
						.get(unit)!
						.map((q) => q.id)
				);
				expect(quiz.filter((q) => ids.has(q.id))).toHaveLength(count);
			}
		}
	});

	it('gives a different quiz each time', () => {
		const ids = (seed: number) =>
			pickQuestions(bankFor([1]), 10, mulberry32(seed)).map((q) => q.id);
		expect(ids(1)).not.toEqual(ids(2));
	});
});

describe('shuffleOptions', () => {
	it('keeps the right answer of every question', () => {
		for (const q of all.filter((x) => x.options)) {
			const moved = shuffleOptions(q, mulberry32(7));
			expect([...moved.options!].sort(), q.id).toEqual([...q.options!].sort());
			expect(rightAnswer(moved), q.id).toEqual(rightAnswer(q));
		}
	});

	it('never shows the steps to put in order in the right order already', () => {
		for (const q of all.filter((x) => x.type === 'order'))
			for (let seed = 0; seed < 200; seed++) {
				const moved = shuffleOptions(q, mulberry32(seed));
				const shown = moved.options!.map((_, i) => i).reverse();
				expect(grade(moved, shown), q.id).toBe(false);
			}
	});

	it('keeps "None of these" at the end', () => {
		const q: QuizQuestion = {
			id: 'q',
			type: 'single',
			prompt: 'p',
			explanation: 'e',
			options: ['None of these', 'a', 'b', 'c'],
			answer: 1
		};
		for (let seed = 0; seed < 20; seed++)
			expect(shuffleOptions(q, mulberry32(seed)).options!.at(-1)).toBe('None of these');
	});
});
