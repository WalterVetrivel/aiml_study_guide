import { describe, expect, it } from 'vitest';
import { makeBins } from './bins';

describe('makeBins', () => {
	it('counts values into equal-width bins, including the maximum', () => {
		const bins = makeBins([0, 1, 1.5, 2, 4, 4], 0, 4, 4);
		expect(bins.map((b) => b.count)).toEqual([1, 2, 1, 2]);
		expect(bins[1].x0).toBe(1);
	});

	it('ignores values outside the range', () => {
		expect(makeBins([-1, 5], 0, 4, 2).every((b) => b.count === 0)).toBe(true);
	});
});
