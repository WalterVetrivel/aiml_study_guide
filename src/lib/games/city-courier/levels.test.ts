import { describe, expect, it } from 'vitest';
import { gameById } from '../games';
import { choiceText, levels, minutes, nextPuzzle, reason } from './levels';
import { deliver, drive, find, follow, goalOf, start, type Choice, type State } from './rules';

/** Every way to choose one option for each parcel */
const plans = (options: Choice[], parcels: number): Choice[][] =>
	parcels
		? plans(options, parcels - 1).flatMap((plan) => options.map((option) => [...plan, option]))
		: [[]];

describe('City Courier', () => {
	it('has a name for every level', () => {
		expect(gameById('city-courier').levels).toHaveLength(levels.length);
	});

	it('has these clocks', () => {
		expect(levels.map(({ best, clock }) => [best, clock])).toEqual([
			[7, 8],
			[12, 13],
			[22.5, 24.5],
			[26.5, 27.5]
		]);
	});

	describe.each(levels.map((level, i) => ({ level, name: `level ${i + 1}` })))(
		'$name',
		({ level }) => {
			const parcels = level.stops.length - 1;

			it('is won only when the right algorithm finds every route', () => {
				for (const plan of plans(level.options, parcels)) {
					const right = plan.every((choice) => choice === level.right);
					expect(follow(level, plan).end, plan.join()).toBe(right ? 'done' : 'late');
				}
			});

			it('gives a reason for every end', () => {
				for (const plan of plans(level.options, parcels))
					expect(reason(level, follow(level, plan))).not.toContain('undefined');
			});

			it('cannot be won in less time by the right algorithm on another route', () => {
				for (let i = 1; i <= parcels; i++) {
					const [from, to] = [level.stops[i - 1], level.stops[i]];
					expect(find(level, level.right, from, to).cost).toBe(find(level, 'ucs', from, to).cost);
				}
			});

			it('has puzzles with one right answer', () => {
				for (const { options, answer } of level.puzzles) {
					expect(new Set(options).size).toBe(options.length);
					expect(options[answer]).toBeTruthy();
				}
			});
		}
	);

	it('asks for the junction that the engine really expands next', () => {
		for (const [level, choice, parcel] of [
			[levels[0], 'bfs', 1],
			[levels[1], 'ucs', 2],
			[levels[2], 'astar', 1],
			[levels[3], 'astar', 2]
		] as const) {
			const puzzle = nextPuzzle(level, choice, parcel);
			const { steps } = find(level, choice, level.stops[parcel - 1], level.stops[parcel]);
			const at = steps.findIndex(
				(step) =>
					step.explored.length ===
					Object.values(puzzle.map!.marks).filter((mark) => mark === 'searched').length
			);
			expect(steps[at + 1].expanded).toBe(puzzle.options[puzzle.answer]);
		}
	});

	it('does not move the van where there is no road, or deliver at the wrong junction', () => {
		const state = start(levels[0]);
		expect(drive(levels[0], state, 'down')).toBe(state);
		expect(deliver(levels[0], state)).toBe(state);
		expect(goalOf(levels[0], state)).toBe('P');
	});

	it('tells a student who leaves a good route what went wrong', () => {
		let state: State = { ...start(levels[0]), choices: ['bfs'] };
		for (let i = 0; i < 8; i++) state = drive(levels[0], state, i % 2 ? 'down' : 'up');
		expect(state.end).toBe('late');
		expect(reason(levels[0], state)).toContain('left its route');
	});

	it('writes minutes in words', () => {
		expect([1, 2.5].map(minutes)).toEqual(['1 minute', '2.5 minutes']);
		expect(Object.keys(choiceText)).toHaveLength(6);
	});
});
