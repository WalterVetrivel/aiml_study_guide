import { describe, expect, it } from 'vitest';
import { alphaBeta, minimax, notesThreePly, textbookTwoPly, threePly } from './gameTree';
import { solve } from './tictactoe';

describe('textbook two-ply game', () => {
	it('minimax gives value 3 and best move a1', () => {
		const r = minimax(textbookTwoPly);
		expect(r.value).toBe(3);
		expect(r.bestMove).toBe('a1');
		expect(r.examined).toBe(13);
	});

	it('alpha-beta gives the same value and prunes c2 and c3', () => {
		const r = alphaBeta(textbookTwoPly);
		expect(r.value).toBe(3);
		expect(r.pruned).toEqual(['c2', 'c3']);
		expect(r.examined).toBe(11);
	});

	it('best-first move ordering prunes at least as much as the given order', () => {
		const good = alphaBeta(textbookTwoPly, 'best-first');
		const bad = alphaBeta(textbookTwoPly, 'worst-first');
		expect(good.value).toBe(3);
		expect(bad.value).toBe(3);
		expect(good.examined).toBeLessThanOrEqual(alphaBeta(textbookTwoPly).examined);
		expect(bad.examined).toBeGreaterThanOrEqual(good.examined);
	});
});

describe('three-ply tree', () => {
	it('alpha-beta matches minimax', () => {
		expect(alphaBeta(threePly).value).toBe(minimax(threePly).value);
		expect(minimax(threePly).value).toBe(5);
	});
});

describe('tic-tac-toe', () => {
	it('perfect play from the empty board is a draw', () => {
		expect(solve('.........').value).toBe(0);
	});

	it('alpha-beta examines far fewer nodes than plain minimax', () => {
		const a = solve('X...O....', true);
		const m = solve('X...O....', false);
		expect(a.value).toBe(m.value);
		expect(a.nodes).toBeLessThan(m.nodes / 2);
	});

	it('X takes an immediate win', () => {
		expect(solve('XX.OO....').move).toBe(2);
	});
});

describe('the three-ply example from the unit notes', () => {
	it('has value 3 and prunes the right child of E and the whole of G', () => {
		const r = alphaBeta(notesThreePly);
		expect(r.value).toBe(3);
		expect(r.pruned).toEqual(['L4', 'G', 'L7', 'L8']);
	});
});
