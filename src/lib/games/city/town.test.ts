import { describe, expect, it } from 'vitest';
import { aStar, breadthFirst, uniformCost } from '#lib/engines/search';
import { exits, makeTown, place, routeProblem, sampleTown } from './town';

describe('town', () => {
	it('names the junctions row by row and joins each to its neighbours', () => {
		const town = makeTown({ blocks: ['hh'], start: 'A', goal: 'F' });
		expect(town.junctions.join('')).toBe('ABCDEF');
		expect(town.roads).toHaveLength(7);
		expect(place(town, 'E')).toEqual([1, 1]);
		expect(Object.keys(exits(town, 'A'))).toEqual(['right', 'down']);
	});

	it('works with the search engines: A* finds the cheapest route and searches less', () => {
		const problem = routeProblem(sampleTown);
		const star = aStar(problem);
		const uniform = uniformCost(problem);
		expect(star.cost).toBe(uniform.cost);
		expect(star.expanded).toBeLessThan(uniform.expanded);
		expect(breadthFirst(problem).path?.at(-1)).toBe('E');
	});

	it('gives jams their cost from both ends, and leaves closed roads out', () => {
		expect(exits(sampleTown, 'K').right).toEqual({ from: 'K', to: 'L', cost: 5 });
		expect(exits(sampleTown, 'L').left?.cost).toBe(5);
		expect(exits(sampleTown, 'L').down).toBeUndefined();
	});
});
