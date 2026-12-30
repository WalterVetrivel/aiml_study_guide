import { describe, expect, it } from 'vitest';
import { levels as courier } from './city-courier/levels';
import { levels as fired } from './dont-get-fired/levels';
import { levels as detective } from './stick-detective/levels';
import { games } from './games';
import { guides } from './guides';

describe('the How to play guides', () => {
	it.each(games.map(({ id }) => id))('%s says how to win and how to lose', (id) => {
		const { steps, win, lose } = guides[id];
		expect(steps.length).toBeGreaterThanOrEqual(2);
		expect(steps.length).toBeLessThanOrEqual(4);
		expect(win.length).toBeGreaterThan(0);
		expect(lose.length).toBeGreaterThan(0);
	});

	// Numbers that the guides give in words, because the levels hold them
	it('gives the same numbers as the levels', () => {
		const trial = detective.flatMap((level) => ('trial' in level ? [level.trial] : []));
		expect(detective.map((level) => 'trial' in level)).toEqual([false, false, false, true]);
		expect(trial[0].target).toBe(20);
		expect(courier.map(({ searchCost }) => searchCost)).toEqual([0, 0, 0.5, 0.5]);
		expect(fired.every(({ tasks }) => tasks.length === 2)).toBe(true);
	});
});
