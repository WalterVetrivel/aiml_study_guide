import { describe, expect, it } from 'vitest';
import { minConflictsSteps } from './minConflictsSteps';

describe('min-conflicts on 4-queens', () => {
	const steps = minConflictsSteps([2, 2, 1, 1], [1, 3]);

	it('goes from three conflicts to none in two moves', () => {
		expect(steps.map((s) => s.conflicts)).toEqual([3, 3, 1, 1, 0]);
		expect(steps.at(-1)!.rows).toEqual([2, 4, 1, 3]);
	});

	it('counts the conflicts of each row as in the table of the example', () => {
		expect(steps[1].counts).toEqual([3, 2, 2, 0]);
		expect(steps[3].counts).toEqual([1, 3, 0, 1]);
	});
});
