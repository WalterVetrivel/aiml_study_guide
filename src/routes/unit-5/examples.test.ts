import { describe, expect, it } from 'vitest';
import { euclidean, gmmEM, kMeans, knn } from '#lib/engines/ml';
import { labels, rounds, totals } from './boosting/rounds';
import { combine, majorityAccuracy, outputs, type Rule } from './ensemble-learning/combine';
import { fruit, rounds as emRounds } from './gaussian-mixture-models/fruit';
import { start, training } from './k-nearest-neighbours/neighbours';
import { quantise, seascape } from './k-means/palette';

const X1 = (v: number[]) => v.map((x) => [x]);

/** The numbers printed in the Unit 5 worked examples */
describe('Unit 5 worked examples', () => {
	it('combination rules for three learners', () => {
		const table: [Rule, number[]][] = [
			['sum', [0.2, 0.5, 0.3]],
			['weighted', [0.18, 0.51, 0.31]],
			['median', [0.2, 0.5, 0.3]],
			['min', [0, 0.4, 0.2]],
			['max', [0.4, 0.6, 0.4]],
			['product', [0, 0.12, 0.024]]
		];
		for (const [rule, expected] of table)
			expected.forEach((v, c) =>
				expect(
					combine(
						outputs.map((o) => o[c]),
						rule
					)
				).toBeCloseTo(v, 10)
			);
	});

	it('majority vote of independent learners', () => {
		expect(majorityAccuracy(1, 0.7)).toBeCloseTo(0.7, 10);
		expect(majorityAccuracy(3, 0.7)).toBeCloseTo(0.784, 10);
		expect(majorityAccuracy(5, 0.7)).toBeCloseTo(0.83692, 10);
	});

	it('AdaBoost: three rounds without a final mistake', () => {
		expect(rounds.map((r) => r.threshold)).toEqual([2.5, 8.5, 5.5]);
		expect(rounds.map((r) => r.plusLeft)).toEqual([true, true, false]);
		const near = (values: number[], expected: number[]) =>
			values.forEach((v, i) => expect(v).toBeCloseTo(expected[i], 3));
		near(
			rounds.map((r) => r.error),
			[0.3, 0.2143, 0.1818]
		);
		near(
			rounds.map((r) => r.beta),
			[0.4286, 0.2727, 0.2222]
		);
		near(
			rounds.map((r) => r.vote),
			[0.8473, 1.2993, 1.5041]
		);
		expect(rounds[1].weights[0]).toBeCloseTo(0.0714, 4);
		expect(rounds[1].weights[6]).toBeCloseTo(0.1667, 4);
		expect(totals.map(Math.sign)).toEqual(labels);
	});

	it('k-means: six numbers', () => {
		const X = X1([2, 3, 4, 10, 11, 12]);
		const run = kMeans(X, 2, Math.random, 10, [[2], [3]]);
		const centres = run.steps.filter((s) => s.phase === 'update').map((s) => s.centroids.flat());
		expect(centres).toEqual([
			[2, 8],
			[3, 11],
			[3, 11]
		]);
		expect(run.steps.at(-1)!.sse).toBe(4);
		const best = (init: number[]) =>
			kMeans(X, init.length, Math.random, 10, X1(init)).steps.at(-1)!.sse;
		expect([best([7]), best([3, 11]), best([2, 3.5, 11]), best([2, 3.5, 10, 11.5])]).toEqual([
			100, 4, 2.5, 1
		]);
	});

	it('colour quantisation: more colours give a smaller error', () => {
		const pixels = seascape();
		const errors = [2, 4, 8, 16].map((k) => quantise(pixels, k).error);
		expect(errors).toEqual([...errors].sort((a, b) => b - a));
	});

	it('KNN: the answer changes with K', () => {
		const X = [
			[2, 3],
			[4, 4],
			[3, 5],
			[6, 3],
			[6, 7]
		];
		const y = [0, 1, 0, 1, 1];
		expect(X.map((p) => Number(euclidean(p, [3, 3]).toFixed(2)))).toEqual([1, 1.41, 2, 3, 5]);
		expect(knn(X, y, [3, 3], 3).label).toBe(0);
		expect(knn(X, y, [3, 3], 5).label).toBe(1);
		const P = training.map((p) => [p.x, p.y]);
		const L = training.map((p) => p.label);
		expect(knn(P, L, [start.x, start.y], 3).label).toBe(1);
		expect(knn(P, L, [start.x, start.y], 7).label).toBe(0);
	});

	it('EM: one round on 3, 4 and 5', () => {
		const component = (mean: number) => ({ weight: 0.5, mean: [mean], variance: [1] });
		const [first, second] = gmmEM(X1([3, 4, 5]), [component(2), component(6)], 1);
		expect(first.responsibilities[0][0]).toBeCloseTo(0.982, 3);
		expect(first.responsibilities[1][0]).toBeCloseTo(0.5, 10);
		expect(second.components[0].mean[0]).toBeCloseTo(3.36, 2);
		expect(second.components[1].mean[0]).toBeCloseTo(4.64, 2);
		expect(second.components[0].weight).toBeCloseTo(0.5, 10);
	});

	it('EM figure: the likelihood never goes down and the two groups are found', () => {
		const ll = emRounds.map((r) => r.logLikelihood);
		ll.slice(1).forEach((v, i) => expect(v).toBeGreaterThanOrEqual(ll[i] - 1e-9));
		const [a, b] = emRounds.at(-1)!.components;
		expect(Math.abs(a.mean[0] - 90)).toBeLessThan(6);
		expect(Math.abs(b.mean[0] - 155)).toBeLessThan(6);
		expect(fruit).toHaveLength(150);
	});
});
