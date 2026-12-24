import { describe, expect, it } from 'vitest';
import { nodes, trail } from './searchTree';

describe('the search tree of the scenery', () => {
	it('visits the nodes in breadth-first order and stops at the goal', () => {
		const queue = ['S'];
		const visited: string[] = [];
		while (queue.length) {
			const name = queue.shift()!;
			visited.push(name);
			if (name === 'G') break;
			queue.push(...nodes.filter((n) => n.parent === name).map((n) => n.name));
		}
		expect(visited).toEqual(nodes.slice(0, -1).map((n) => n.name));
	});

	it('lights the way back from the goal to the start', () => {
		const lit = nodes.filter((n) => n.back >= 0).sort((a, b) => a.back - b.back);
		expect(lit.map((n) => n.name)).toEqual(['G', 'H', 'C', 'S']);
		expect(trail).toHaveLength(3);
	});
});
