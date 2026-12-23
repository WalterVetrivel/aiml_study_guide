import { describe, expect, it } from 'vitest';
import { basket } from '#lib/data/datasets';
import {
	classificationMetrics,
	leastSquares,
	mean,
	regressionMetrics,
	variance
} from '#lib/engines/ml';
import { normalise, standardise } from '#lib/engines/ml/scaling';
import { cost, descend } from '#lib/engines/ml/descent';
import { maximumLikelihood } from '#lib/engines/ml/likelihood';

/** The numbers printed in the Unit 3 worked examples */
describe('Unit 3 worked examples', () => {
	it('house prices: MAE 13.33, MSE 200 and R² 0.88', () => {
		const m = regressionMetrics([200, 250, 300], [210, 240, 320]);
		expect(m.mae).toBeCloseTo(13.33, 2);
		expect(m.mse).toBeCloseTo(200, 10);
		expect(m.r2).toBeCloseTo(0.88, 10);
	});

	it('bread and butter: support 0.5, confidence 0.67 and lift 0.89', () => {
		const bread = basket.filter((b) => b.includes('bread'));
		const both = bread.filter((b) => b.includes('butter'));
		expect(both.length / basket.length).toBe(0.5);
		expect(both.length / bread.length).toBeCloseTo(0.67, 2);
		const butter = basket.filter((b) => b.includes('butter')).length / basket.length;
		expect(both.length / bread.length / butter).toBeCloseTo(0.89, 2);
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

	it('four houses: MAE 2, MSE 4.5, RMSE 2.12 and R² 0.964', () => {
		const m = regressionMetrics([50, 60, 70, 80], [52, 57, 71, 78]);
		expect([m.mae, m.mse]).toEqual([2, 4.5]);
		expect(Math.sqrt(m.mse)).toBeCloseTo(2.12, 2);
		expect(m.r2).toBeCloseTo(0.964, 10);
	});

	it('spam filter: accuracy 0.85, precision 0.889, recall 0.8 and F1 0.842', () => {
		const m = classificationMetrics({ tp: 40, fn: 10, fp: 5, tn: 45 });
		expect(m.accuracy).toBeCloseTo(0.85, 10);
		expect(m.precision).toBeCloseTo(0.889, 3);
		expect(m.recall).toBeCloseTo(0.8, 10);
		expect(m.f1).toBeCloseTo(0.842, 3);
	});

	it('ages with a missing value: mean 35 and standard deviation 10', () => {
		const ages = [20, 35, 30, 40, 50];
		expect(mean([20, 30, 40, 50])).toBe(35);
		expect(normalise(ages).map((v) => Number(v.toFixed(3)))).toEqual([0, 0.5, 0.333, 0.667, 1]);
		expect(standardise(ages)).toEqual([-1.5, 0, -0.5, 0.5, 1.5]);
	});

	it('marks 4 to 12: mean 8, variance 8', () => {
		expect([mean([4, 6, 8, 10, 12]), variance([4, 6, 8, 10, 12])]).toEqual([8, 8]);
	});

	it('hours and marks: covariance 14.8, correlation 0.949 and the line 33.8 + 7.4x', () => {
		const x = [1, 2, 3, 4, 5];
		const y = [42, 50, 50, 68, 70];
		const cov = mean(x.map((v, i) => (v - mean(x)) * (y[i] - mean(y))));
		expect(cov).toBeCloseTo(14.8, 10);
		expect(variance(y)).toBeCloseTo(121.6, 10);
		expect(cov / Math.sqrt(variance(x) * variance(y))).toBeCloseTo(0.949, 3);
		const line = leastSquares(
			x.map((v) => [v]),
			y
		);
		expect(line).toEqual([expect.closeTo(33.8, 6), expect.closeTo(7.4, 6)]);
	});

	it('the Python program prints 33.8 and 7.4', () => {
		const y = [42, 50, 50, 68, 70];
		let [w0, w1] = [0, 0];
		for (let i = 0; i < 2000; i++) {
			const error = y.map((v, k) => w0 + w1 * (k + 1) - v);
			w0 -= 0.05 * mean(error);
			w1 -= 0.05 * mean(error.map((e, k) => e * (k + 1)));
		}
		expect([w0.toFixed(1), w1.toFixed(1)]).toEqual(['33.8', '7.4']);
	});

	it('gradient descent on (w − 4)² and on (w − 3)² + 1', () => {
		const first = descend(0, 0.1, 3, 4);
		[0, 0.8, 1.44, 1.952].forEach((v, i) => expect(first[i]).toBeCloseTo(v, 10));
		[10.24, 6.5536, 4.1943].forEach((v, i) => expect(cost(first[i + 1], 4)).toBeCloseTo(v, 4));
		const second = descend(0, 0.2, 3, 3);
		[0, 1.2, 1.92, 2.352].forEach((v, i) => expect(second[i]).toBeCloseTo(v, 10));
		[4.24, 2.17, 1.42].forEach((v, i) => expect(cost(second[i + 1], 3, 1)).toBeCloseTo(v, 2));
	});

	it('one epoch of SGD gives the weights 1.8, 1.92 and 2.892', () => {
		let w = 1;
		const weights = [
			[2, 6],
			[1, 3],
			[3, 9]
		].map(([x, y]) => (w -= 0.1 * (w * x - y) * x));
		[1.8, 1.92, 2.892].forEach((v, i) => expect(weights[i]).toBeCloseTo(v, 10));
	});

	it('one update with R = 10: 8.25 with Q-learning and 7.35 with SARSA', () => {
		const update = (next: number) => 2 + 0.5 * (10 + 0.9 * next - 2);
		expect(update(5)).toBeCloseTo(8.25, 10);
		expect(update(3)).toBeCloseTo(7.35, 10);
	});
});
