import { describe, expect, it } from 'vitest';
import { cost, slope } from '#lib/engines/ml/descent';
import { gameById } from '../games';
import { levels, type Level } from './levels';
import {
	ask,
	atCamp,
	between,
	bowl,
	contour,
	EDGE,
	length,
	outside,
	step,
	turn,
	twoValleys,
	type Spot
} from './rules';

type Choice = { rate: number; size?: number };
/** Walks with a rule for the next choice. Gives the time used, and how it ended. */
function walk({ valley, start, budget, guides }: Level, choose: (at: Spot, i: number) => Choice) {
	let at = start;
	let used = 0;
	let asked = 0;
	for (let i = 0; ; i++) {
		const { rate, size = 1 } = choose(at, i);
		const price = guides ? size : 1;
		if (used + price > budget) return { end: 'time', used, at };
		const who = guides ? turn(guides.order, asked, size) : [];
		at = step(at, ask(valley, at, guides?.errors ?? [], who), rate);
		used += price;
		asked += size;
		if (outside(at)) return { end: 'off the map', used, at };
		if (atCamp(valley, at)) return { end: 'camp', used, at };
	}
}
const always = (level: Level, rate: number, size?: number) => walk(level, () => ({ rate, size }));

describe('the levels of Foggy Valley', () => {
	it('there is one for each name, and each puzzle has different options', () => {
		expect(levels).toHaveLength(gameById('foggy-valley').levels!.length);
		for (const { options } of levels.flatMap((level) => level.puzzles))
			expect(new Set(options).size).toBe(options.length);
	});

	it('starts on the map and in the fog', () => {
		for (const { valley, start } of levels) {
			expect(outside(start)).toBe(false);
			expect(between(start, valley.camp)).toBeGreaterThan(3);
		}
	});

	it('1: only the learning rate in the middle works', () => {
		const [level] = levels;
		expect(always(level, 0.03).end).toBe('time');
		expect(always(level, 0.3).end).toBe('camp');
		expect(always(level, 0.3).used).toBeLessThanOrEqual(level.goal);
		expect(always(level, 1.2).end).toBe('off the map');
	});

	it('2: the largest learning rate that still goes down is the fastest', () => {
		const level = levels[1];
		expect(always(level, 0.05).end).toBe('time');
		expect(always(level, 0.3).end).toBe('time');
		expect(always(level, 0.6).end).toBe('camp');
		expect(always(level, 0.6).used).toBeLessThanOrEqual(level.goal);
		expect(always(level, 0.8).end).toBe('off the map');
	});

	it('3: one guide for each step reaches the camp, and larger groups are too slow', () => {
		const level = levels[2];
		expect(always(level, 0.3, 1).end).toBe('camp');
		expect(always(level, 0.3, 1).used).toBeLessThanOrEqual(level.goal);
		expect(always(level, 0.3, 4).end).toBe('time');
		for (const rate of level.rates) expect(always(level, rate, 8).end).toBe('time');
	});

	it('4: the learning rate must become smaller', () => {
		const level = levels[3];
		for (const rate of level.rates)
			for (const size of level.guides!.sizes) expect(always(level, rate, size).end).toBe('time');
		for (const long of [2, 3, 4]) {
			const { end, used } = walk(level, (_, i) => ({ rate: i < long ? 0.4 : 0.1 }));
			expect(end).toBe('camp');
			expect(used).toBeLessThanOrEqual(level.goal);
		}
	});

	it('5: only the noise takes the hiker out of the first valley', () => {
		const level = levels[4];
		for (const size of level.guides!.sizes) {
			expect(always(level, 0.3, size).end).toBe('off the map');
			expect(always(level, 0.05, size).end).toBe('time');
		}
		// All the guides together never leave the first valley, also with a lot of time
		const batch = walk({ ...level, budget: 800 }, (_, i) => ({ rate: i ? 0.3 : 0.05, size: 8 }));
		expect(batch.end).toBe('time');
		expect(batch.at.x).toBeLessThan(-2);
		for (const short of [1, 2]) {
			const { end, used } = walk(level, ({ x }, i) => ({
				rate: i < short || x > 0.4 ? 0.05 : 0.3
			}));
			expect(end).toBe('camp');
			expect(used).toBeLessThanOrEqual(level.goal);
		}
	});
});

describe('the rules of Foggy Valley', () => {
	it('the errors of the guides add up to 0, and everyone is asked once in an epoch', () => {
		for (const { guides, valley, start } of levels) {
			if (!guides) continue;
			const { errors, order } = guides;
			expect(turn(order, 5, 8).sort()).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
			const all = ask(valley, start, errors, order);
			const exact = valley.gradient(start);
			expect(all.x).toBeCloseTo(exact.x);
			expect(all.y).toBeCloseTo(exact.y);
		}
	});

	it('uses the same bowl as the topic page', () => {
		const valley = bowl(1, 1, 3, 3);
		expect(valley.height({ x: 1, y: 3 })).toBe(cost(1));
		expect(valley.gradient({ x: 1, y: 3 }).x).toBe(slope(1));
	});

	it('the gradient is the slope of the height, and the camp is the lowest point', () => {
		const h = 1e-5;
		for (const valley of [bowl(0.15, 1.5, 2.5), twoValleys()]) {
			for (const { x, y } of [
				{ x: -4, y: 1 },
				{ x: 0.5, y: -3 }
			]) {
				const found = valley.gradient({ x, y });
				const up = (dx: number, dy: number) =>
					(valley.height({ x: x + dx, y: y + dy }) - valley.height({ x: x - dx, y: y - dy })) /
					(2 * h);
				expect(found.x).toBeCloseTo(up(h, 0), 3);
				expect(found.y).toBeCloseTo(up(0, h), 3);
			}
			expect(length(valley.gradient(valley.camp))).toBeCloseTo(0, 4);
			expect(valley.height(valley.camp)).toBeCloseTo(0, 6);
			for (let x = -EDGE; x <= EDGE; x += 0.5)
				expect(valley.height({ x, y: 0 })).toBeGreaterThanOrEqual(-1e-9);
		}
	});

	it('a contour line has one height', () => {
		const valley = bowl(1, 1);
		const lines = contour(valley, 9);
		expect(lines.length).toBeGreaterThan(20);
		for (const spot of lines.flat()) expect(length(spot)).toBeCloseTo(3, 1);
	});
});
