import { describe, expect, it } from 'vitest';
import { gameById } from '../games';
import { levels } from './levels';
import { distance, HEIGHT, run, spread, WIDTH, type Point } from './rules';

/** Every way to choose some of these */
const choose = <T>(list: T[], count: number): T[][] =>
	count === 0
		? [[]]
		: list.flatMap((first, i) =>
				choose(list.slice(i + 1), count - 1).map((rest) => [first, ...rest])
			);

const [byHand, starts, elbow, outlier, last] = levels;

describe('the levels of Pizza Hubs', () => {
	it('there is one for each name, with houses on the map and different options', () => {
		expect(levels).toHaveLength(gameById('pizza-hubs').levels!.length);
		for (const { houses, puzzles } of levels) {
			for (const [x, y] of houses) {
				expect(x > 0.8 && x < WIDTH - 0.8).toBe(true);
				expect(y > 0.8 && y < HEIGHT - 0.8).toBe(true);
			}
			for (const { options } of puzzles) expect(new Set(options).size).toBe(options.length);
		}
	});

	it('1: the steps by hand are the steps of k-means', () => {
		const { steps, late } = run({ houses: byHand.houses, hubs: byHand.start! });
		expect(late.length).toBeLessThan(byHand.houses.length);
		byHand.rounds!.forEach((round, i) => {
			const step = steps[i + 1];
			for (const task of round) {
				if (task.kind === 'house') {
					expect(step.phase).toBe('assign');
					// The two distances are different enough to see on the map
					const [a, b] = step.centroids.map((hub) => distance(byHand.houses[task.house], hub));
					expect(Math.abs(a - b)).toBeGreaterThan(1.3);
				} else {
					expect(step.phase).toBe('update');
					expect(distance(task.places[task.right], step.centroids[task.hub])).toBeCloseTo(0);
				}
			}
		});
		// The house of the second round really changes its hub, and then nothing changes any more
		expect(steps[1].assignments[3]).not.toBe(steps[3].assignments[3]);
		expect(steps[5].assignments).toEqual(steps[3].assignments);
	});

	it('2: one start in each group always wins, and a third of the other starts lose', () => {
		const { houses, spots = [] } = starts;
		const group = (house: number) => Math.floor(house / 5);
		const all = choose(spots, 4);
		const good = all.filter((some) => new Set(some.map(group)).size === 4);
		const late = (some: number[]) => run({ houses, hubs: some.map((i) => houses[i]) }).late.length;
		for (const some of good) expect(late(some)).toBe(0);
		const others = all.filter((some) => !good.includes(some));
		expect(others.filter((some) => late(some) > 0).length / others.length).toBeGreaterThan(0.33);
	});

	it('3: only the elbow keeps to the budget, and the error always falls', () => {
		const { houses, hubs, budget = 0 } = elbow;
		const days = (hubs as number[]).map((count) => run({ houses, hubs: spread(houses, count) }));
		expect(days.map((day) => day.cost <= budget)).toEqual([
			false,
			false,
			true,
			false,
			false,
			false
		]);
		for (let i = 1; i < days.length; i++) expect(days[i].error).toBeLessThan(days[i - 1].error);
	});

	it('4: only the courier for the outlier brings every pizza on time', () => {
		const { houses, start = [], apart = [] } = outlier;
		const late = [undefined, ...apart].map(
			(house) => run({ houses, hubs: start, apart: house }).late.length
		);
		expect(late.map((count) => count === 0)).toEqual([false, false, true, false]);
	});

	it('5: needs the courier, 4 hubs and a good start', () => {
		const { houses, spots = [], apart = [], hubs, budget = 0 } = last;
		const wins = [undefined, ...apart].flatMap((house) =>
			(hubs as number[]).flatMap((count) =>
				choose(spots, count)
					.map((some) => run({ houses, hubs: some.map((i) => houses[i]), apart: house }))
					.filter(({ cost, late }) => cost <= budget && !late.length)
					.map(() => ({ house, count }))
			)
		);
		expect(wins.length).toBeGreaterThan(5);
		expect(wins.every(({ house, count }) => house === 16 && count === 4)).toBe(true);
		// Without a good start, 4 hubs are also not enough
		expect(wins.length).toBeLessThan(choose(spots, 4).length);
	});
});

describe('the rules of Pizza Hubs', () => {
	it('starts far apart with one hub in each corner', () => {
		const corners: Point[] = [
			[1, 1],
			[2, 1],
			[1, 14],
			[19, 14]
		];
		expect(spread(corners, 3)).toEqual([corners[0], corners[3], corners[2]]);
	});

	it('the house with its own courier has no hub and is never late', () => {
		const day = run({ houses: outlier.houses, hubs: outlier.start!, apart: 10 });
		expect(day.hubOf[10]).toBeUndefined();
		expect(day.late).not.toContain(10);
		expect(day.steps.every((step) => step.assignments.length === 11)).toBe(true);
	});
});
