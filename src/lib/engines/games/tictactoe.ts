/**
 * Tic-tac-toe with minimax and alpha-beta, for checking the engines on a real game.
 * Board is 9 characters: 'X', 'O' or '.'; X is MAX and moves first.
 */
export type Board = string;

const lines = [
	[0, 1, 2],
	[3, 4, 5],
	[6, 7, 8],
	[0, 3, 6],
	[1, 4, 7],
	[2, 5, 8],
	[0, 4, 8],
	[2, 4, 6]
];

export function winner(b: Board): 'X' | 'O' | null {
	for (const [a, c, d] of lines)
		if (b[a] !== '.' && b[a] === b[c] && b[a] === b[d]) return b[a] as 'X' | 'O';
	return null;
}

export const toMove = (b: Board) =>
	[...b].filter((c) => c === 'X').length > [...b].filter((c) => c === 'O').length ? 'O' : 'X';

/** Utility for X: +1 win, -1 loss, 0 draw; null if the game is not over */
export function utility(b: Board): number | null {
	const w = winner(b);
	if (w) return w === 'X' ? 1 : -1;
	return b.includes('.') ? null : 0;
}

export function moves(b: Board): number[] {
	return [...b].flatMap((c, i) => (c === '.' ? [i] : []));
}

export function play(b: Board, i: number): Board {
	return b.slice(0, i) + toMove(b) + b.slice(i + 1);
}

export interface TttResult {
	value: number;
	move: number | null;
	nodes: number;
}

export function solve(b: Board, prune = true): TttResult {
	let nodes = 0;
	const rec = (s: Board, alpha: number, beta: number): number => {
		nodes++;
		const u = utility(s);
		if (u !== null) return u;
		const max = toMove(s) === 'X';
		let v = max ? -Infinity : Infinity;
		for (const m of moves(s)) {
			const cv = rec(play(s, m), alpha, beta);
			if (max) {
				v = Math.max(v, cv);
				alpha = Math.max(alpha, v);
			} else {
				v = Math.min(v, cv);
				beta = Math.min(beta, v);
			}
			if (prune && alpha >= beta) break;
		}
		return v;
	};
	const max = toMove(b) === 'X';
	let best: number | null = null;
	let bestV = max ? -Infinity : Infinity;
	nodes++;
	for (const m of moves(b)) {
		const v = rec(play(b, m), -Infinity, Infinity);
		if (max ? v > bestV : v < bestV) {
			bestV = v;
			best = m;
		}
	}
	const u = utility(b);
	return { value: u ?? bestV, move: best, nodes };
}
