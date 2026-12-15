import { describe, expect, it } from 'vitest';
import { queensTree } from './queensTree';

describe('4-queens search tree', () => {
	it('backtracking finds 2, 4, 1, 3', () => {
		const r = queensTree(4, 'bt');
		expect(r.solution).toEqual([2, 4, 1, 3]);
	});
	it('forward checking finds the same solution with fewer values tried', () => {
		const bt = queensTree(4, 'bt');
		const fc = queensTree(4, 'fc');
		expect(fc.solution).toEqual([2, 4, 1, 3]);
		expect(fc.tried).toBeLessThan(bt.tried);
	});
	it('forward checking after Q1 = 1 leaves the textbook domains', () => {
		const fc = queensTree(4, 'fc');
		expect(fc.steps[1].domains).toEqual([[1], [3, 4], [2, 4], [2, 3]]);
	});
});
