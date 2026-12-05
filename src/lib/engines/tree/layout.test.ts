import { describe, expect, it } from 'vitest';
import { layoutTree } from './layout';

describe('layoutTree', () => {
	it('places leaves left to right and centres parents', () => {
		const t = layoutTree([
			{ id: 'A', parent: null },
			{ id: 'B', parent: 'A' },
			{ id: 'C', parent: 'A' },
			{ id: 'D', parent: 'B' },
			{ id: 'E', parent: 'B' }
		]);
		const x = Object.fromEntries(t.nodes.map((n) => [n.id, n.x]));
		expect(x).toEqual({ D: 0, E: 1, B: 0.5, C: 2, A: 1.25 });
		expect(t.width).toBe(3);
		expect(t.depth).toBe(3);
	});
});
