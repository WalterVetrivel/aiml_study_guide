import type { GraphMap } from '#lib/engines/search';

/** The example graph from the unit slides. Start 0, goal 3. Successors in the listed order. */
export const slidesGraph: GraphMap = {
	nodes: {
		'0': [60, 50],
		'5': [230, 50],
		'2': [60, 180],
		'4': [230, 180],
		'3': [60, 300],
		'1': [230, 300]
	},
	edges: [
		['0', '5', 1],
		['0', '2', 1],
		['5', '4', 1],
		['2', '4', 1],
		['2', '3', 1],
		['4', '1', 1],
		['4', '2', 1]
	],
	directed: true,
	ordered: true
};

/** A search tree with root S and goal K, used for BFS, DFS, DLS and IDS. Children left to right. */
export const exampleTree: GraphMap = {
	nodes: {
		S: [200, 30],
		A: [110, 110],
		B: [290, 110],
		C: [60, 190],
		D: [160, 190],
		G: [250, 190],
		H: [340, 190],
		E: [30, 270],
		F: [90, 270],
		I: [250, 270],
		K: [340, 270]
	},
	edges: [
		['S', 'A', 1],
		['S', 'B', 1],
		['A', 'C', 1],
		['A', 'D', 1],
		['B', 'G', 1],
		['B', 'H', 1],
		['C', 'E', 1],
		['C', 'F', 1],
		['G', 'I', 1],
		['H', 'K', 1]
	],
	directed: true,
	ordered: true
};

/** A search tree with root S and goal G at depth 3, for DFS and iterative deepening */
export const depthTree: GraphMap = {
	nodes: {
		S: [200, 30],
		A: [110, 110],
		H: [300, 110],
		B: [60, 190],
		C: [160, 190],
		I: [265, 190],
		J: [340, 190],
		D: [30, 270],
		E: [90, 270],
		G: [160, 270],
		K: [265, 270]
	},
	edges: [
		['S', 'A', 1],
		['S', 'H', 1],
		['A', 'B', 1],
		['A', 'C', 1],
		['H', 'I', 1],
		['H', 'J', 1],
		['B', 'D', 1],
		['B', 'E', 1],
		['C', 'G', 1],
		['I', 'K', 1]
	],
	directed: true,
	ordered: true
};

/** Part of the Romania map, from Sibiu to Bucharest, as in the textbook's uniform-cost example */
export const sibiuBucharest: GraphMap = {
	nodes: {
		Sibiu: [40, 40],
		'Rimnicu Vilcea': [80, 170],
		Fagaras: [260, 40],
		Pitesti: [190, 290],
		Bucharest: [330, 290]
	},
	edges: [
		['Sibiu', 'Rimnicu Vilcea', 80],
		['Sibiu', 'Fagaras', 99],
		['Rimnicu Vilcea', 'Pitesti', 97],
		['Pitesti', 'Bucharest', 101],
		['Fagaras', 'Bucharest', 211]
	]
};
