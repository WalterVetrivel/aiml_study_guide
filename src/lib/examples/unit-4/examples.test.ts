import { describe, expect, it } from 'vitest';
import {
	bayesianLinearRegression,
	categoricalNaiveBayes,
	classificationMetrics,
	entropy,
	gainRatio,
	gini,
	informationGain,
	leastSquares,
	mean,
	variance,
	playTennis,
	regressionMetrics,
	sigmoid,
	splitInfo,
	svm
} from '#lib/engines/ml';
import { examPass } from '#lib/data/datasets';
import { mulberry32 } from '#lib/viz/core/random';
import { explain } from '#lib/engines/ml/risk';
import { salaries, sse } from '#lib/engines/ml/salaries';
import { bestFit, crossEntropy } from '../../../routes/unit-4/logistic-regression/students';
import { fitPolynomial } from '../../../routes/unit-4/overfitting-cross-validation/polynomial';
import { growForest } from '../../../routes/unit-4/random-forests/forest';
import { lassoFit, ridgeFit } from '../../../routes/unit-4/regularisation/penalty';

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

	const hours = [1, 2, 3, 4, 5];
	const marks = [42, 50, 50, 68, 70];

	it('hours and marks: the line 33.8 + 7.4x, SSE 60.4 and R² 0.90', () => {
		const [w0, w1] = leastSquares(
			hours.map((h) => [h]),
			marks
		);
		expect(w0).toBeCloseTo(33.8, 8);
		expect(w1).toBeCloseTo(7.4, 8);
		const m = regressionMetrics(
			marks,
			hours.map((h) => w0 + w1 * h)
		);
		expect(m.mse * 5).toBeCloseTo(60.4, 8);
		expect(m.r2).toBeCloseTo(0.9, 2);
		expect(w0 + w1 * 6).toBeCloseTo(78.2, 8);
		expect(w0 + w1 * 10).toBeCloseTo(107.8, 8);
	});

	it('house prices: the model is 20 + 10x₁ + 5x₂', () => {
		const houses = [
			[1, 1],
			[2, 1],
			[2, 2],
			[3, 2],
			[3, 3]
		];
		const w = leastSquares(houses, [35, 45, 50, 60, 65]);
		[20, 10, 5].forEach((v, i) => expect(w[i]).toBeCloseTo(v, 8));
	});

	it('gradient descent on hours and marks: the table of three steps', () => {
		let [w0, w1] = [0, 0];
		const rows = [0, 1, 2, 3].map(() => {
			const error = hours.map((h, i) => w0 + w1 * h - marks[i]);
			const g0 = mean(error);
			const g1 = mean(error.map((e, i) => e * hours[i]));
			const row = [w0, w1, g0, g1, mean(error.map((e) => e * e)) / 2];
			w0 -= 0.05 * g0;
			w1 -= 0.05 * g1;
			return row.map((v) => v.toFixed(2));
		});
		expect(rows).toEqual([
			['0.00', '0.00', '-56.00', '-182.80', '1628.80'],
			['2.80', '9.14', '-25.78', '-73.86', '341.37'],
			['4.09', '12.83', '-13.41', '-29.37', '125.50'],
			['4.76', '14.30', '-8.34', '-11.20', '88.41']
		]);
		expect(60.4 / 10).toBeCloseTo(6.04, 10);
	});

	it('glucose: 0.269, 0.500 and 0.731, with losses 0.313 and 1.313', () => {
		const p = [100, 120, 140].map((g) => sigmoid(0.05 * g - 6));
		expect(p.map((v) => v.toFixed(3))).toEqual(['0.269', '0.500', '0.731']);
		expect(-Math.log(p[2])).toBeCloseTo(0.313, 3);
		expect(-Math.log(1 - p[2])).toBeCloseTo(1.313, 3);
	});

	it('softmax of 2, 1 and 0', () => {
		const e = [2, 1, 0].map(Math.exp);
		const total = e[0] + e[1] + e[2];
		expect(total).toBeCloseTo(11.107, 3);
		expect(e.map((v) => (v / total).toFixed(3))).toEqual(['0.665', '0.245', '0.090']);
	});

	it('discriminant: the distance of (3, 2) from the boundary is 1.34', () => {
		expect((2 * 3 - 2 - 1) / Math.hypot(2, -1)).toBeCloseTo(1.34, 2);
	});

	it('a node with 6 Yes and 2 No: entropy 0.811 and Gini index 0.375', () => {
		const node = 'YYYYYYNN'.split('').map((Play) => ({ Play }));
		expect(entropy(node, 'Play')).toBeCloseTo(0.811, 3);
		expect(gini(node, 'Play')).toBeCloseTo(0.375, 10);
	});

	it('play tennis: split information, gain ratio, branches and the Gini split', () => {
		const each = (f: (name: string) => number) =>
			['Outlook', 'Humidity', 'Wind', 'Temperature'].map((name) => f(name).toFixed(3));
		expect(each((f) => splitInfo(playTennis, f))).toEqual(['1.577', '1.000', '0.985', '1.557']);
		expect(each((f) => gainRatio(playTennis, f, 'Play'))).toEqual([
			'0.156',
			'0.152',
			'0.049',
			'0.019'
		]);
		const days = (o: string) => playTennis.filter((d) => d.Outlook === o);
		const gain = (o: string, f: string) => informationGain(days(o), f, 'Play');
		expect(gain('Sunny', 'Humidity')).toBeCloseTo(0.971, 3);
		expect(gain('Sunny', 'Temperature')).toBeCloseTo(0.571, 3);
		expect(gain('Sunny', 'Wind')).toBeCloseTo(0.02, 3);
		expect(gain('Rain', 'Wind')).toBeCloseTo(0.971, 3);
		const after = (gini(days('Sunny'), 'Play') * 5 + gini(days('Rain'), 'Play') * 5) / 14;
		expect(after).toBeCloseTo(0.343, 3);
		expect(gini(playTennis, 'Play') - after).toBeCloseTo(0.116, 3);
	});

	it('5-fold cross-validation: 0.84 with standard deviation 0.03, and 82%', () => {
		const scores = [0.82, 0.85, 0.8, 0.88, 0.85];
		expect(mean(scores)).toBeCloseTo(0.84, 10);
		expect(variance(scores)).toBeCloseTo(0.00076, 10);
		expect(Math.sqrt(variance(scores))).toBeCloseTo(0.03, 2);
		expect(mean([80, 85, 90, 75, 80])).toBe(82);
	});

	it('rows left out of a bootstrap sample', () => {
		expect((1 - 1 / 5) ** 5).toBeCloseTo(0.328, 3);
		expect((1 - 1 / 1000) ** 1000).toBeCloseTo(0.368, 3);
	});
});
