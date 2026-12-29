import { describe, expect, it } from 'vitest';
import { gameById } from '../games';
import { levels } from './levels';
import { CASES } from './models';
import {
	earned,
	finish,
	lakh,
	LOSS,
	mistake,
	quarterEnd,
	SHARP,
	START,
	startQuarter,
	TARGET,
	type Fit
} from './rules';
import { tasks, type Task } from './tasks';

const all: [string, Task][] = Object.entries(tasks);
const rightOf = (task: Task, fit: Fit, seed: number) =>
	task.choices
		.find((choice) => choice.fit === fit)!
		.run(seed)
		.hits.filter(Boolean).length;

describe('Don’t Get Fired', () => {
	it('has a name for every quarter, and uses each task once', () => {
		expect(gameById('dont-get-fired').levels).toHaveLength(levels.length);
		expect(new Set(levels.flatMap((level) => level.tasks)).size).toBe(all.length);
	});

	it.each(all)(
		'%s: the best model always earns the most, and the trap loses',
		(_, task) => {
			expect(task.choices.map(({ fit }) => fit).sort()).toEqual(['best', 'fair', 'trap']);
			expect(new Set(task.seeds).size).toBe(12);
			for (const seed of task.seeds) {
				for (const { run } of task.choices) expect(run(seed).hits).toHaveLength(CASES);
				const [best, fair, trap] = (['best', 'fair', 'trap'] as const).map((fit) =>
					rightOf(task, fit, seed)
				);
				// Two of these always reach the third star
				expect(best).toBeGreaterThanOrEqual(17);
				expect(fair).toBeLessThanOrEqual(best);
				expect(fair).toBeGreaterThan(0);
				expect(earned('best', best)).toBeGreaterThan(earned('fair', fair));
				// A forest decides loans well. It fails because nobody can explain it.
				if (task !== tasks.loans) expect(trap).toBeLessThan(fair);
			}
		},
		60_000
	);

	it.each(all)('%s: gives the same result for the same data', (_, task) => {
		const { run } = task.choices[0];
		expect(run(task.seeds[0])).toEqual(run(task.seeds[0]));
	});

	it.each(all)('%s: has different reasons, and only good models have one', (_, task) => {
		const reasons = [...task.excuses, ...task.choices.flatMap(({ why }) => why ?? [])];
		expect(new Set(reasons).size).toBe(4);
		for (const { fit, why } of task.choices) expect(!!why).toBe(fit !== 'trap');
	});

	it('can be won, with the third star, by the best choices', () => {
		const now = finish(finish(startQuarter(), 'best', 17), 'best', 17);
		expect(quarterEnd(now, 2)).toBe('won');
		expect(now.money).toBeGreaterThanOrEqual(SHARP);
	});

	it('gives no third star for a model that is only fair', () => {
		expect(finish(finish(startQuarter(), 'best', 20), 'fair', 19).money).toBeLessThan(SHARP);
	});

	it('cannot be won after a trap, even with a perfect second task', () => {
		for (const now of [
			finish(finish(startQuarter(), 'trap', 20), 'best', 20),
			finish(finish(startQuarter(), 'best', 20), 'trap', 20)
		]) {
			expect(quarterEnd(now, 2)).toBe('target');
			expect(now.money).toBe(START + 300 - LOSS);
			expect(now.money).toBeLessThan(TARGET);
		}
	});

	it('is lost by three mistakes, and by two traps', () => {
		const start = startQuarter();
		expect(quarterEnd(mistake(mistake(start)), 2)).toBeUndefined();
		expect(quarterEnd(mistake(mistake(mistake(start))), 2)).toBe('trust');
		expect(quarterEnd(finish(finish(start, 'trap', 0), 'trap', 0), 2)).toBe('money');
	});

	it('writes money in lakh', () => {
		expect([START, 285, 0].map(lakh)).toEqual(['₹3 lakh', '₹2.85 lakh', '₹0 lakh']);
	});
});
