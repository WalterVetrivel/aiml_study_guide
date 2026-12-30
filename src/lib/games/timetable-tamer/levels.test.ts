import { describe, expect, it } from 'vitest';
import { backtrackingSearch, isSolution } from '#lib/engines/csp/csp';
import { gameById } from '../games';
import { levels, type Level } from './levels';
import {
	asCsp,
	clashes,
	countClashes,
	domain,
	inConflict,
	places,
	waiting,
	type Lecture,
	type Timetable
} from './rules';

const build = levels.filter((level) => !level.start);
const repair = levels.find((level) => level.start)!;

/** Classes that are placed by backtracking, with one rule for the next class. Places go from left to right. */
function placed(
	{ board }: Level,
	next: (waiting: Lecture[], table: Timetable) => Lecture,
	lookAhead: boolean
) {
	let count = 0;
	const go = (table: Timetable): boolean => {
		const left = waiting(board, table);
		if (!left.length) return true;
		const lecture = next(left, table);
		return domain(board, table, lecture).some((place) => {
			count += 1;
			const after = { ...table, [lecture.id]: place };
			const stuck = waiting(board, after).some((other) => !domain(board, after, other).length);
			return !(lookAhead && stuck) && go(after);
		});
	};
	expect(go({})).toBe(true);
	return count;
}
const first = (left: Lecture[]) => left[0];
const fewestLeft =
	({ board }: Level) =>
	(left: Lecture[], table: Timetable) =>
		left.reduce((a, b) =>
			domain(board, table, b).length < domain(board, table, a).length ? b : a
		);

/** Every timetable that is one move away */
const moved = ({ board }: Level, table: Timetable, ids = board.classes.map(({ id }) => id)) =>
	ids.flatMap((id) =>
		places(board)
			.filter((place) => !Object.values(table).includes(place))
			.map((place): Timetable => ({ ...table, [id]: place }))
	);

describe('Timetable Tamer', () => {
	it('has a name for every level', () => {
		expect(gameById('timetable-tamer').levels).toHaveLength(levels.length);
	});

	it('has a solution for every level that the search code of the topic page finds', () => {
		for (const { board } of levels) {
			const csp = asCsp(board);
			const { solution } = backtrackingSearch(csp);
			expect(solution).not.toBeNull();
			expect(isSolution(csp, solution!)).toBe(true);
			expect(countClashes(board, solution as Timetable)).toBe(0);
		}
	});

	it('counts the same steps as the search code of the topic page', () => {
		for (const level of build) {
			const csp = asCsp(level.board);
			expect(placed(level, first, false)).toBe(backtrackingSearch(csp).assignments);
			expect(placed(level, first, true)).toBe(
				backtrackingSearch(csp, { inference: 'forward-checking' }).assignments
			);
		}
	});

	it('finds each kind of clash', () => {
		const { board } = levels[3];
		const [ai, ml, , os, , , maths] = board.classes;
		const table: Timetable = { AI: '9 R1' };
		expect(clashes(board, table, os, '9 R2')).toEqual([{ rule: 'teacher', other: ai }]);
		expect(clashes(board, table, maths, '9 R1')).toEqual([{ rule: 'room', other: ai }]);
		expect(clashes(board, table, ml, '9 R2')).toEqual([
			{ rule: 'lab' },
			{ rule: 'time' },
			{ rule: 'batch', other: ai }
		]);
		expect(clashes(board, table, ml, '10 Lab')).toEqual([]);
	});

	it('needs one move for each class, and leaves a few for mistakes', () => {
		for (const { board, moves, fewest } of build) {
			expect(fewest).toBe(board.classes.length);
			expect(moves).toBeGreaterThanOrEqual(fewest + 2);
		}
	});

	it('is lost by a student who does not check the rules, where a broken rule costs a move', () => {
		for (const { board, moves } of build.filter((level) => !level.counts)) {
			let tries = 0;
			// Tries every empty place from the left, and goes back when nothing fits
			const go = (table: Timetable): boolean => {
				const [lecture] = waiting(board, table);
				if (!lecture) return true;
				return places(board)
					.filter((place) => !Object.values(table).includes(place))
					.some((place) => {
						tries += 1;
						return (
							!clashes(board, table, lecture, place).length && go({ ...table, [lecture.id]: place })
						);
					});
			};
			expect(go({})).toBe(true);
			expect(tries).toBeGreaterThan(moves);
		}
	});

	it('is won by the method that each level teaches, and not by the one before', () => {
		const [one, two, three, four] = levels;
		expect(placed(one, first, false)).toBe(one.fewest);
		// Backtracking is needed, and it is enough
		expect(placed(two, first, false)).toBeGreaterThan(two.fewest);
		expect(placed(two, first, false)).toBeLessThanOrEqual(two.moves);
		expect(placed(three, first, false)).toBeGreaterThan(three.moves);
		expect(placed(three, first, true)).toBeLessThanOrEqual(three.moves);
		expect(placed(four, first, true)).toBeGreaterThan(four.moves);
		expect(placed(four, fewestLeft(four), true)).toBe(four.fewest);
	});

	it('starts the repair level with a full timetable and 4 clashes', () => {
		const { board, start } = repair;
		expect(waiting(board, start!)).toEqual([]);
		expect(new Set(Object.values(start!)).size).toBe(board.classes.length);
		expect(countClashes(board, start!)).toBe(4);
	});

	it('can be repaired in 3 moves with min-conflicts, and not in 2', () => {
		const { board, start, fewest } = repair;
		const solved = (table: Timetable) => !countClashes(board, table);
		const two = moved(repair, start!).flatMap((table) => [table, ...moved(repair, table)]);
		expect(two.some(solved)).toBe(false);

		// Each move takes a class with a clash to one of the empty places with the fewest clashes
		let tables = [start!];
		for (let i = 0; i < fewest; i++)
			tables = tables.flatMap((table) =>
				inConflict(board, table).flatMap((lecture) => {
					const all = moved(repair, table, [lecture.id]);
					const count = (after: Timetable) =>
						clashes(board, after, lecture, after[lecture.id]).length;
					const least = Math.min(...all.map(count));
					return all.filter((after) => count(after) === least);
				})
			);
		expect(tables.some(solved)).toBe(true);
	});

	it('has puzzles with one right answer', () => {
		for (const { puzzles } of levels)
			for (const { options, answer } of puzzles) {
				expect(new Set(options).size).toBe(options.length);
				expect(options[answer]).toBeTruthy();
			}
	});
});
