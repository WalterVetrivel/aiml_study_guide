/**
 * The 8-puzzle and the water jug problem, two classic problem formulations.
 */
import type { SearchProblem } from '../types';

/** 8-puzzle board as a 9-character string read row by row; 0 is the blank */
export type Board = string;

export const puzzleGoal: Board = '123456780';

const blankMoves: [string, number, number][] = [
	['Up', -1, 0],
	['Down', 1, 0],
	['Left', 0, -1],
	['Right', 0, 1]
];

/** Number of tiles out of place, h1 (the blank is not counted) */
export function misplacedTiles(b: Board, goal: Board = puzzleGoal): number {
	let n = 0;
	for (let i = 0; i < 9; i++) if (b[i] !== '0' && b[i] !== goal[i]) n++;
	return n;
}

/** Sum of the city-block distances of the tiles from their goal positions, h2 */
export function manhattan(b: Board, goal: Board = puzzleGoal): number {
	let d = 0;
	for (let i = 0; i < 9; i++) {
		if (b[i] === '0') continue;
		const j = goal.indexOf(b[i]);
		d += Math.abs(Math.floor(i / 3) - Math.floor(j / 3)) + Math.abs((i % 3) - (j % 3));
	}
	return d;
}

export function eightPuzzle(
	start: Board,
	heuristic: 'misplaced' | 'manhattan' = 'manhattan',
	goal: Board = puzzleGoal
): SearchProblem<Board> {
	return {
		initial: start,
		isGoal: (b) => b === goal,
		successors: (b) => {
			const i = b.indexOf('0');
			const r = Math.floor(i / 3);
			const c = i % 3;
			return blankMoves
				.filter(([, dr, dc]) => r + dr >= 0 && r + dr < 3 && c + dc >= 0 && c + dc < 3)
				.map(([action, dr, dc]) => {
					const j = (r + dr) * 3 + c + dc;
					const arr = [...b];
					[arr[i], arr[j]] = [arr[j], arr[i]];
					return { action: `Blank ${action.toLowerCase()}`, state: arr.join(''), cost: 1 };
				});
		},
		key: (b) => b,
		h: (b) => (heuristic === 'manhattan' ? manhattan(b, goal) : misplacedTiles(b, goal)),
		label: (b) => `${b.slice(0, 3)}/${b.slice(3, 6)}/${b.slice(6)}`.replace(/0/g, '_')
	};
}

/** Water jug state: litres in jug A and jug B */
export type Jugs = [number, number];

/**
 * Two jugs of capacity a and b, no markings, a tap and a drain.
 * The goal is to have exactly `target` litres in either jug.
 */
export function waterJug(a = 4, b = 3, target = 2): SearchProblem<Jugs> {
	return {
		initial: [0, 0],
		isGoal: ([x, y]) => x === target || y === target,
		successors: ([x, y]) => {
			const pourAB = Math.min(x, b - y);
			const pourBA = Math.min(y, a - x);
			const all: [string, Jugs][] = [
				[`Fill A`, [a, y]],
				[`Fill B`, [x, b]],
				[`Empty A`, [0, y]],
				[`Empty B`, [x, 0]],
				[`Pour A into B`, [x - pourAB, y + pourAB]],
				[`Pour B into A`, [x + pourBA, y - pourBA]]
			];
			return all
				.filter(([, s]) => s[0] !== x || s[1] !== y)
				.map(([action, state]) => ({ action, state, cost: 1 }));
		},
		key: ([x, y]) => `(${x},${y})`
	};
}
