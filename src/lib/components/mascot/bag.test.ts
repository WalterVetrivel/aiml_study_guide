import { expect, it } from 'vitest';
import { bag } from './bag';

it('gives every item once before it repeats one, and never the same one twice in a row', () => {
	const next = bag(() => [1, 2, 3, 4]);
	expect([next(), next(), next(), next()].sort()).toEqual([1, 2, 3, 4]);
	let last = next();
	for (let i = 0; i < 40; i++) {
		const now = next();
		expect(now).not.toBe(last);
		last = now;
	}
});

it('gives nothing from an empty list, and repeats a single item', () => {
	expect(bag(() => [])()).toBeUndefined();
	const one = bag(() => ['a']);
	expect([one(), one()]).toEqual(['a', 'a']);
});
