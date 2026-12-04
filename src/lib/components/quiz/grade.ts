import type { QuizQuestion } from './types';

export type Response = number | number[] | string | null;

/** Returns true when the response is correct. Pure, so it is unit tested. */
export function grade(q: QuizQuestion, response: Response): boolean {
	if (response === null || response === undefined) return false;
	switch (q.type) {
		case 'single':
			return response === q.answer;
		case 'multiple': {
			if (!Array.isArray(response) || !Array.isArray(q.answer)) return false;
			const a = [...response].sort((x, y) => x - y);
			const b = [...q.answer].sort((x, y) => x - y);
			return a.length === b.length && a.every((v, i) => v === b[i]);
		}
		case 'numeric': {
			const value = typeof response === 'string' ? Number(response.trim()) : Number(response);
			if (Number.isNaN(value) || typeof q.answer !== 'number') return false;
			return Math.abs(value - q.answer) <= (q.tolerance ?? 0);
		}
		case 'order': {
			const answer = q.answer;
			if (!Array.isArray(response) || !Array.isArray(answer)) return false;
			return response.length === answer.length && response.every((v, i) => v === answer[i]);
		}
	}
}
