import { describe, expect, it } from 'vitest';
import { graphProblem, type GraphMap } from '#lib/engines/search';
import { algorithmById } from '#lib/engines/search/algorithms';
import { astarGraph, greedyGraph } from './graphs';

const run = (id: 'greedy' | 'astar' | 'ucs', map: GraphMap, start: string, goal: string) =>
	algorithmById(id).run(graphProblem(map, start, goal), { goal });

describe('worked examples on the informed search page', () => {
	it('greedy search from P to S misses the cheapest path, and A* finds it', () => {
		const greedy = run('greedy', greedyGraph, 'P', 'S');
		expect([greedy.path?.join(), greedy.cost]).toEqual(['P,C,U,S', 11]);
		const astar = run('astar', greedyGraph, 'P', 'S');
		expect([astar.path?.join(), astar.cost]).toEqual(['P,R,E,S', 10]);
	});

	it('A* from S to G expands the nodes in the table and costs 23', () => {
		const astar = run('astar', astarGraph, 'S', 'G');
		expect([astar.path?.join(), astar.cost]).toEqual(['S,A,D,F,G', 23]);
		expect(
			astar.steps
				.map((s) => s.expanded)
				.filter(Boolean)
				.join()
		).toBe('S,A,D,F,B,C,G');
	});

	it.each([
		['P to S', greedyGraph, 'S'],
		['S to G', astarGraph, 'G']
	] as const)('h never overestimates on the graph %s', (_name, map, goal) => {
		for (const node of Object.keys(map.nodes)) {
			const best = run('ucs', map, node, goal).cost ?? Infinity;
			expect(map.h![node], node).toBeLessThanOrEqual(best);
		}
	});
});
