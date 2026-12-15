/**
 * The Romania road map from Russell and Norvig, chapter 3, with road distances
 * in km and straight-line distances to Bucharest (the h_SLD heuristic).
 */
import type { SearchProblem } from '../types';

export const romaniaRoads: [string, string, number][] = [
	['Arad', 'Zerind', 75],
	['Arad', 'Sibiu', 140],
	['Arad', 'Timisoara', 118],
	['Zerind', 'Oradea', 71],
	['Oradea', 'Sibiu', 151],
	['Timisoara', 'Lugoj', 111],
	['Lugoj', 'Mehadia', 70],
	['Mehadia', 'Drobeta', 75],
	['Drobeta', 'Craiova', 120],
	['Craiova', 'Rimnicu Vilcea', 146],
	['Craiova', 'Pitesti', 138],
	['Sibiu', 'Fagaras', 99],
	['Sibiu', 'Rimnicu Vilcea', 80],
	['Rimnicu Vilcea', 'Pitesti', 97],
	['Fagaras', 'Bucharest', 211],
	['Pitesti', 'Bucharest', 101],
	['Bucharest', 'Giurgiu', 90],
	['Bucharest', 'Urziceni', 85],
	['Urziceni', 'Hirsova', 98],
	['Hirsova', 'Eforie', 86],
	['Urziceni', 'Vaslui', 142],
	['Vaslui', 'Iasi', 92],
	['Iasi', 'Neamt', 87]
];

/** Straight-line distance to Bucharest */
export const sldBucharest: Record<string, number> = {
	Arad: 366,
	Bucharest: 0,
	Craiova: 160,
	Drobeta: 242,
	Eforie: 161,
	Fagaras: 176,
	Giurgiu: 77,
	Hirsova: 151,
	Iasi: 226,
	Lugoj: 244,
	Mehadia: 241,
	Neamt: 234,
	Oradea: 380,
	Pitesti: 100,
	'Rimnicu Vilcea': 193,
	Sibiu: 253,
	Timisoara: 329,
	Urziceni: 80,
	Vaslui: 199,
	Zerind: 374
};

/** Map positions for drawing, roughly following the textbook figure */
export const romaniaLayout: Record<string, [number, number]> = {
	Arad: [60, 120],
	Zerind: [85, 70],
	Oradea: [120, 25],
	Timisoara: [65, 215],
	Lugoj: [160, 260],
	Mehadia: [165, 315],
	Drobeta: [160, 370],
	Craiova: [290, 385],
	'Rimnicu Vilcea': [235, 210],
	Sibiu: [205, 150],
	Fagaras: [335, 160],
	Pitesti: [370, 265],
	Bucharest: [480, 315],
	Giurgiu: [450, 395],
	Urziceni: [565, 285],
	Hirsova: [665, 285],
	Eforie: [705, 370],
	Vaslui: [630, 175],
	Iasi: [590, 90],
	Neamt: [500, 55]
};

export interface GraphMap {
	nodes: Record<string, [number, number]>;
	edges: [string, string, number][];
	h?: Record<string, number>;
	/** Edges go one way only, from the first node to the second */
	directed?: boolean;
	/** Keep successors in the order the edges are listed, instead of alphabetical order */
	ordered?: boolean;
}

export const romania: GraphMap = { nodes: romaniaLayout, edges: romaniaRoads, h: sldBucharest };

/**
 * Turns a weighted graph into a search problem. Edges go both ways unless the map
 * is directed. Neighbours are in alphabetical order unless the map is ordered.
 */
export function graphProblem(
	map: GraphMap,
	start: string,
	goal: string,
	useHeuristic = true
): SearchProblem<string> {
	const adj = new Map<string, { to: string; cost: number }[]>();
	for (const [a, b, c] of map.edges) {
		if (!adj.has(a)) adj.set(a, []);
		if (!adj.has(b)) adj.set(b, []);
		adj.get(a)!.push({ to: b, cost: c });
		if (!map.directed) adj.get(b)!.push({ to: a, cost: c });
	}
	if (!map.ordered) for (const list of adj.values()) list.sort((x, y) => x.to.localeCompare(y.to));
	return {
		initial: start,
		isGoal: (s) => s === goal,
		successors: (s) =>
			(adj.get(s) ?? []).map((e) => ({ action: `Go to ${e.to}`, state: e.to, cost: e.cost })),
		key: (s) => s,
		h: useHeuristic && map.h ? (s) => map.h![s] ?? 0 : undefined
	};
}
