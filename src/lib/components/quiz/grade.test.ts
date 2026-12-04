import { describe, expect, it } from 'vitest';
import { grade } from './grade';
import type { QuizQuestion } from './types';

const base = { id: 'q', prompt: 'p', explanation: 'e' };

describe('grade', () => {
	it('grades single choice', () => {
		const q: QuizQuestion = { ...base, type: 'single', options: ['a', 'b'], answer: 1 };
		expect(grade(q, 1)).toBe(true);
		expect(grade(q, 0)).toBe(false);
		expect(grade(q, null)).toBe(false);
	});

	it('grades multiple choice regardless of order', () => {
		const q: QuizQuestion = { ...base, type: 'multiple', options: ['a', 'b', 'c'], answer: [0, 2] };
		expect(grade(q, [2, 0])).toBe(true);
		expect(grade(q, [0])).toBe(false);
	});

	it('grades numeric answers with tolerance', () => {
		const q: QuizQuestion = { ...base, type: 'numeric', answer: 0.5, tolerance: 0.01 };
		expect(grade(q, '0.505')).toBe(true);
		expect(grade(q, '0.6')).toBe(false);
		expect(grade(q, 'abc')).toBe(false);
	});

	it('grades ordering questions', () => {
		const q: QuizQuestion = { ...base, type: 'order', options: ['x', 'y', 'z'], answer: [2, 0, 1] };
		expect(grade(q, [2, 0, 1])).toBe(true);
		expect(grade(q, [0, 1, 2])).toBe(false);
	});
});
