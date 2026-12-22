import { describe, expect, it } from 'vitest';
import { basket } from '#lib/data/datasets';
import { mean, regressionMetrics, variance } from '#lib/engines/ml';
import { normalise, standardise } from './data-preprocessing/scaling';
import { cost, descend } from './gradient-descent/descent';
import { maximumLikelihood } from './probability-statistics-ml/likelihood';

/** The numbers printed in the Unit 3 worked examples */
describe('Unit 3 worked examples', () => {
	it('house prices: MAE 13.33, MSE 200 and R² 0.88', () => {
		const m = regressionMetrics([200, 250, 300], [210, 240, 320]);
		expect(m.mae).toBeCloseTo(13.33, 2);
		expect(m.mse).toBeCloseTo(200, 10);
		expect(m.r2).toBeCloseTo(0.88, 10);
	});

	it('bread and butter: support 0.5 and confidence 0.67', () => {
		const bread = basket.filter((b) => b.includes('bread'));
		const both = bread.filter((b) => b.includes('butter'));
		expect(both.length / basket.length).toBe(0.5);
		expect(both.length / bread.length).toBeCloseTo(0.67, 2);
	});

	it('ages: normalised and standardised values', () => {
		const ages = [20, 30, 40, 50, 60];
		expect(normalise(ages)).toEqual([0, 0.25, 0.5, 0.75, 1]);
		expect(standardise(ages).map((z) => Number(z.toFixed(2)))).toEqual([
			-1.41, -0.71, 0, 0.71, 1.41
		]);
	});

	it('the data 2, 4, 4, 6 has mean 4, variance 2 and standard deviation 1.41', () => {
		expect(mean([2, 4, 4, 6])).toBe(4);
		expect(variance([2, 4, 4, 6])).toBe(2);
		expect(maximumLikelihood([2, 4, 4, 6]).sd).toBeCloseTo(1.41, 2);
	});

	it('coin: 7 heads in 10 is most likely for p = 0.7', () => {
		const like = (p: number) => p ** 7 * (1 - p) ** 3;
		expect(like(0.5)).toBeCloseTo(0.00098, 5);
		expect(like(0.7)).toBeCloseTo(0.00222, 5);
		expect(like(0.9)).toBeCloseTo(0.00048, 5);
	});

	it('gradient descent: three steps from 0', () => {
		const w = descend(0, 0.1, 3);
		[0, 0.6, 1.08, 1.464].forEach((v, i) => expect(w[i]).toBeCloseTo(v, 10));
		expect(cost(w[3])).toBeCloseTo(2.36, 2);
	});

	it('one update: 3.75 with Q-learning and 2.85 with SARSA', () => {
		const update = (next: number) => 2 + 0.5 * (1 + 0.9 * next - 2);
		expect(update(5)).toBeCloseTo(3.75, 10);
		expect(update(3)).toBeCloseTo(2.85, 10);
	});
});
