import type { GraphMap } from '#lib/engines/search';

/**
 * A small weighted graph where greedy best-first search returns a costlier
 * path (cost 9) than A* (cost 8). The heuristic is admissible and consistent.
 */
export const smallGraph: GraphMap = {
	nodes: {
		S: [40, 160],
		A: [170, 60],
		B: [170, 260],
		C: [330, 160],
		G: [470, 160]
	},
	edges: [
		['S', 'A', 1],
		['S', 'B', 4],
		['A', 'B', 2],
		['A', 'C', 5],
		['A', 'G', 12],
		['B', 'C', 2],
		['C', 'G', 3]
	],
	h: { S: 7, A: 6, B: 4, C: 2, G: 0 }
};
