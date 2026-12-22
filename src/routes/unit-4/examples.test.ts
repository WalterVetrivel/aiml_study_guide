import { describe, expect, it } from 'vitest';
import {
	bayesianLinearRegression,
	categoricalNaiveBayes,
	classificationMetrics,
	entropy,
	gini,
	informationGain,
	leastSquares,
	playTennis,
	sigmoid,
	svm
} from '#lib/engines/ml';
import { examPass } from '#lib/data/datasets';
import { mulberry32 } from '#lib/viz/core/random';
import { explain } from './interpretability/risk';
import { salaries, sse } from './linear-regression/salaries';
import { bestFit, crossEntropy } from './logistic-regression/students';
import { fitPolynomial } from './overfitting-cross-validation/polynomial';
import { growForest } from './random-forests/forest';
import { lassoFit, ridgeFit } from './regularisation/penalty';

const X = salaries.map((p) => [p.x]);
const y = salaries.map((p) => p.y);

/** The numbers printed in the Unit 4 worked examples */
describe('Unit 4 worked examples', () => {
	it('salaries: the line is 2.2 + 0.6x with SSE 2.4', () => {
		const [w0, w1] = leastSquares(X, y);
		expect(w0).toBeCloseTo(2.2, 8);
		expect(w1).toBeCloseTo(0.6, 8);
		expect(sse(w0, w1)).toBeCloseTo(2.4, 8);
	});

	it('ridge and lasso slopes for one weight', () => {
		const table = [
			[0, 0.6, 0.6],
			[2, 0.5, 0.5],
			[10, 0.3, 0.1],
			[12, 0.27, 0]
		];
		for (const [lambda, r, l] of table) {
			expect(ridgeFit(X, y, lambda)[1]).toBeCloseTo(r, 2);
			expect(lassoFit(X, y, lambda)[1]).toBeCloseTo(l, 6);
		}
	});

	it('one Bayesian weight: mean 1.33 and prediction variance 2.5', () => {
		const variance = 1 / (1 ** 2 + 2 ** 2 + 1);
		expect((1 * 2 + 2 * 3) * variance).toBeCloseTo(1.33, 2);
		expect(3 ** 2 * variance + 1).toBeCloseTo(2.5, 10);
	});

	it('the Bayesian mean is the ridge solution when the intercept has a wide prior too', () => {
		// The shared function also shrinks the intercept, so centre the data to compare the slopes
		const cx = X.map(([x]) => [x - 3]);
		const cy = y.map((v) => v - 4);
		const slope = bayesianLinearRegression(cx, cy, 2, 1).mean[1];
		expect(slope).toBeCloseTo(ridgeFit(cx, cy, 2)[1], 8);
	});

	it('hours of study: 0.18, 0.50 and 0.82, with losses 0.20 and 1.71', () => {
		expect([3, 4, 5].map((h) => sigmoid(1.5 * h - 6).toFixed(2))).toEqual(['0.18', '0.50', '0.82']);
		expect(-Math.log(0.82)).toBeCloseTo(0.2, 2);
		expect(-Math.log(0.18)).toBeCloseTo(1.71, 2);
	});

	it('the best sigmoid cannot be improved by a small change', () => {
		const { w, b, loss } = bestFit();
		for (const d of [-0.05, 0.05]) {
			expect(crossEntropy(w + d, b)).toBeGreaterThan(loss);
			expect(crossEntropy(w, b + d)).toBeGreaterThan(loss);
		}
	});

	it('play tennis: No has probability 0.80', () => {
		const day = { Outlook: 'Sunny', Temperature: 'Cool', Humidity: 'High', Wind: 'Strong' };
		const r = categoricalNaiveBayes(playTennis, 'Play').explain(day);
		expect(r.find((e) => e.c === 'Yes')!.score).toBeCloseTo(0.0053, 4);
		expect(r.find((e) => e.c === 'No')!.score).toBeCloseTo(0.0206, 4);
		expect(r.find((e) => e.c === 'No')!.posterior).toBeCloseTo(0.8, 2);
		expect(
			categoricalNaiveBayes(playTennis, 'Play', 1).likelihood('Outlook', 'Overcast', 'No')
		).toBe(1 / 8);
	});

	it('SVM on two points: w = (0.5, 0.5), b = −2 and margin 2.83', () => {
		const m = svm(
			[
				[1, 1],
				[3, 3]
			],
			[-1, 1],
			10,
			undefined,
			mulberry32(1)
		);
		expect(m.w![0]).toBeCloseTo(0.5, 6);
		expect(m.w![1]).toBeCloseTo(0.5, 6);
		expect(m.b).toBeCloseTo(-2, 6);
		expect(2 / Math.hypot(...m.w!)).toBeCloseTo(2.83, 2);
	});

	it('play tennis: entropy, Gini index and information gain', () => {
		expect(entropy(playTennis, 'Play')).toBeCloseTo(0.94, 3);
		expect(gini(playTennis, 'Play')).toBeCloseTo(0.459, 3);
		const gain = (f: string) => Number(informationGain(playTennis, f, 'Play').toFixed(3));
		expect(['Outlook', 'Humidity', 'Wind', 'Temperature'].map(gain)).toEqual([
			0.247, 0.152, 0.048, 0.029
		]);
	});

	it('a forest makes fewer out-of-bag errors than one tree', () => {
		const rows = examPass.points.map((p) => ({ x: [p.x1, p.x2], label: p.label }));
		const mean = (size: number) =>
			[1, 2, 3, 4, 5].reduce((s, k) => s + growForest(rows, size, mulberry32(k)).oobError, 0) / 5;
		expect(mean(51)).toBeLessThan(mean(1));
		expect(growForest(rows, 200, mulberry32(1)).leftOut).toBeCloseTo(0.37, 1);
	});

	it('polynomials: the training error falls, and the test error rises again', () => {
		const fits = [1, 3, 9].map(fitPolynomial);
		expect(fits[1].trainError).toBeLessThan(fits[0].trainError);
		expect(fits[2].trainError).toBeLessThan(fits[1].trainError);
		expect(fits[1].testError).toBeLessThan(fits[0].testError);
		expect(fits[2].testError).toBeGreaterThan(fits[1].testError);
	});

	it('spam filter with 200 emails', () => {
		const m = classificationMetrics({ tp: 40, fp: 10, fn: 20, tn: 130 });
		expect(m.accuracy).toBeCloseTo(0.85, 10);
		expect(m.precision).toBeCloseTo(0.8, 10);
		expect(m.recall).toBeCloseTo(0.67, 2);
		expect(m.specificity).toBeCloseTo(0.93, 2);
		expect(m.f1).toBeCloseTo(0.73, 2);
	});

	it('one patient: score 1.15 and probability 0.76', () => {
		const e = explain({ glucose: 160, bmi: 35, age: 50 });
		[1.6, 0.25, 0.2].forEach((v, i) => expect(e.parts[i].value).toBeCloseTo(v, 10));
		expect(e.score).toBeCloseTo(1.15, 10);
		expect(e.probability).toBeCloseTo(0.76, 2);
		expect(explain({ glucose: 120, bmi: 30, age: 40 }).probability).toBeCloseTo(0.29, 2);
	});
});
