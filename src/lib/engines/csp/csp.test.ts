import { describe, expect, it } from 'vitest';
import {
	ac3,
	australia,
	backtrackingSearch,
	isSolution,
	minConflicts,
	lessThanChain,
	pathConsistency,
	queens,
	timetable
} from './csp';

describe('Australia map colouring', () => {
	it('backtracking finds a valid 3-colouring', () => {
		const csp = australia();
		const r = backtrackingSearch(csp);
		expect(r.solution).not.toBeNull();
		expect(isSolution(csp, r.solution!)).toBe(true);
	});

	it('MRV with forward checking needs no backtracking', () => {
		const r = backtrackingSearch(australia(), {
			variableOrder: 'mrv-degree',
			inference: 'forward-checking'
		});
		expect(r.backtracks).toBe(0);
		// Degree heuristic starts with SA, the most constrained region
		expect(r.steps[1].current).toBe('SA');
	});

	it('AC-3 cannot rule out 2 colours, but path consistency can', () => {
		const two = australia(['red', 'blue']);
		expect(ac3(two).consistent).toBe(true);
		expect(pathConsistency(two).consistent).toBe(false);
		expect(backtrackingSearch(two).solution).toBeNull();
	});

	it('AC-3 detects that WA = red, Q = green cannot be completed (textbook example)', () => {
		const csp = australia();
		const d = { ...csp.domains, WA: ['red'], Q: ['green'] };
		const r = ac3(csp, d);
		// NT and SA both need blue, but they are neighbours
		expect(r.consistent).toBe(false);
		expect(Object.values(r.domains).some((v) => v.length === 0)).toBe(true);
	});
});

describe('n-queens', () => {
	it('solves 4-queens and 8-queens with every option', () => {
		for (const n of [4, 8]) {
			const csp = queens(n);
			for (const o of [
				{},
				{ variableOrder: 'mrv' as const, inference: 'forward-checking' as const },
				{ inference: 'mac' as const, valueOrder: 'lcv' as const },
				{ backjumping: true }
			]) {
				const r = backtrackingSearch(csp, o);
				expect(isSolution(csp, r.solution!)).toBe(true);
			}
		}
	});

	it('forward checking tries fewer assignments than plain backtracking on 8-queens', () => {
		const plain = backtrackingSearch(queens(8));
		const fc = backtrackingSearch(queens(8), { inference: 'forward-checking' });
		expect(fc.assignments).toBeLessThan(plain.assignments);
	});

	it('min-conflicts solves 8-queens', () => {
		const csp = queens(8);
		const a = minConflicts(csp, 2000, 7);
		expect(a && isSolution(csp, a)).toBe(true);
	});
});

describe('timetable and X < Y < Z examples', () => {
	it('AC-3 reduces X < Y < Z to X = 1, Y = 2, Z = 3', () => {
		const r = ac3(lessThanChain());
		expect(r.consistent).toBe(true);
		expect(r.domains).toEqual({ X: ['1'], Y: ['2'], Z: ['3'] });
	});

	it('backtracking finds a valid timetable', () => {
		const csp = timetable();
		const r = backtrackingSearch(csp);
		expect(r.solution).not.toBeNull();
		expect(isSolution(csp, r.solution!)).toBe(true);
		expect(r.solution!.ML).not.toBe('9');
		expect(Number(r.solution!.AI)).toBeLessThan(Number(r.solution!.OS));
	});
});
