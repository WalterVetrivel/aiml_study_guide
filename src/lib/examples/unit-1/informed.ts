import type { GraphMap } from '#lib/engines/search';

/** The greedy best-first example from the unit notes. h(R) and h(E) are higher than the real costs. */
export const greedyGraph: GraphMap = {
	nodes: {
		P: [80, 130],
		R: [220, 40],
		C: [290, 170],
		E: [420, 120],
		S: [500, 220],
		A: [40, 270],
		U: [350, 290],
		M: [170, 330],
		N: [430, 370],
		L: [250, 420]
	},
	edges: [
		['P', 'A', 4],
		['P', 'C', 4],
		['P', 'R', 4],
		['R', 'E', 5],
		['C', 'R', 2],
		['C', 'M', 6],
		['C', 'U', 3],
		['E', 'U', 5],
		['E', 'S', 1],
		['A', 'M', 3],
		['U', 'S', 4],
		['U', 'N', 5],
		['M', 'U', 5],
		['M', 'L', 2],
		['L', 'N', 5],
		['N', 'S', 6]
	],
	h: { P: 10, A: 11, C: 6, R: 8, M: 9, U: 4, E: 3, L: 9, N: 6, S: 0 },
	directed: true,
	ordered: true
};

/** The same graph with h values that never overestimate, so that A* can use it too */
export const admissibleGraph: GraphMap = {
	...greedyGraph,
	h: { ...greedyGraph.h, C: 5, R: 6, E: 1 }
};

/** The A* example from the unit notes. The cheapest path is S, A, D, F, G (cost 23). h(H) is 6, not 7 as in the notes, so that h never overestimates. */
export const astarGraph: GraphMap = {
	nodes: {
		S: [290, 40],
		A: [70, 90],
		B: [250, 140],
		C: [430, 120],
		D: [170, 220],
		E: [520, 200],
		F: [380, 260],
		H: [40, 280],
		I: [230, 330],
		G: [550, 330],
		J: [140, 430],
		K: [370, 430]
	},
	edges: [
		['S', 'A', 4],
		['S', 'B', 10],
		['S', 'C', 11],
		['A', 'B', 8],
		['A', 'D', 5],
		['B', 'D', 15],
		['C', 'D', 8],
		['C', 'E', 20],
		['C', 'F', 2],
		['D', 'H', 16],
		['D', 'I', 20],
		['D', 'F', 1],
		['F', 'G', 13],
		['E', 'G', 19],
		['H', 'I', 1],
		['H', 'J', 2],
		['I', 'J', 5],
		['I', 'K', 13],
		['I', 'G', 5],
		['J', 'K', 7],
		['K', 'G', 16]
	],
	h: { S: 7, A: 8, B: 6, C: 5, D: 5, E: 3, F: 3, G: 0, H: 6, I: 4, J: 5, K: 3 },
	directed: true,
	ordered: true
};

/** The 8-puzzle example from the unit notes, read row by row; 0 is the blank */
export const puzzleStart = '283164705';
export const puzzleGoal = '123804765';
export const puzzleMoves = ['Up', 'Up', 'Left', 'Down', 'Right'];
