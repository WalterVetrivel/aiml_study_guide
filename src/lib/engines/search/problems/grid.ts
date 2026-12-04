/**
 * Grid path-finding: S is the start, G the goal, # a wall. Moves are up, down,
 * left and right, each costing 1, or the digit in a cell for weighted terrain.
 * The heuristic is the Manhattan distance, which is admissible here.
 */
import type { SearchProblem } from '../types';

export interface Cell {
	r: number;
	c: number;
}

export interface Grid {
	rows: number;
	cols: number;
	walls: Set<string>;
	cost: Map<string, number>;
	start: Cell;
	goal: Cell;
}

export const cellKey = (c: Cell) => `${c.r},${c.c}`;

export function parseGrid(lines: string[]): Grid {
	const walls = new Set<string>();
	const cost = new Map<string, number>();
	let start: Cell = { r: 0, c: 0 };
	let goal: Cell = { r: 0, c: 0 };
	lines.forEach((line, r) =>
		[...line].forEach((ch, c) => {
			const k = `${r},${c}`;
			if (ch === '#') walls.add(k);
			else if (ch === 'S') start = { r, c };
			else if (ch === 'G') goal = { r, c };
			else if (/[2-9]/.test(ch)) cost.set(k, Number(ch));
		})
	);
	return {
		rows: lines.length,
		cols: Math.max(...lines.map((l) => l.length)),
		walls,
		cost,
		start,
		goal
	};
}

const moves: [string, number, number][] = [
	['Up', -1, 0],
	['Right', 0, 1],
	['Down', 1, 0],
	['Left', 0, -1]
];

export function gridProblem(g: Grid): SearchProblem<Cell> {
	return {
		initial: g.start,
		isGoal: (s) => s.r === g.goal.r && s.c === g.goal.c,
		successors: (s) =>
			moves
				.map(([action, dr, dc]) => ({ action, state: { r: s.r + dr, c: s.c + dc } }))
				.filter(
					({ state: n }) =>
						n.r >= 0 && n.c >= 0 && n.r < g.rows && n.c < g.cols && !g.walls.has(cellKey(n))
				)
				.map((x) => ({ ...x, cost: g.cost.get(cellKey(x.state)) ?? 1 })),
		key: cellKey,
		h: (s) => Math.abs(s.r - g.goal.r) + Math.abs(s.c - g.goal.c),
		label: (s) => `(${s.r},${s.c})`
	};
}

export const sampleGrid = [
	'S....#......',
	'.##..#.####.',
	'..#..#....#.',
	'..#.....#.#.',
	'..####..#...',
	'.......##.#G'
];
