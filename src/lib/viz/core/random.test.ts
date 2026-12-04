import { describe, expect, it } from 'vitest';
import { mulberry32, normal } from './random';

describe('mulberry32', () => {
	it('is repeatable for the same seed', () => {
		const a = mulberry32(42);
		const b = mulberry32(42);
		expect([a(), a(), a()]).toEqual([b(), b(), b()]);
	});

	it('stays in [0, 1)', () => {
		const r = mulberry32(7);
		for (let i = 0; i < 1000; i++) {
			const v = r();
			expect(v >= 0 && v < 1).toBe(true);
		}
	});
});

describe('normal', () => {
	it('has mean near 0 and standard deviation near 1', () => {
		const n = normal(mulberry32(1));
		const xs = Array.from({ length: 5000 }, n);
		const mean = xs.reduce((s, x) => s + x, 0) / xs.length;
		const sd = Math.sqrt(xs.reduce((s, x) => s + (x - mean) ** 2, 0) / xs.length);
		expect(Math.abs(mean)).toBeLessThan(0.05);
		expect(Math.abs(sd - 1)).toBeLessThan(0.05);
	});
});
