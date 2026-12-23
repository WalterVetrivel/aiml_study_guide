import { describe, expect, it } from 'vitest';
import { euclidean, gmmEM, kMeans, knn } from '#lib/engines/ml';
import { labels, rounds, totals } from '#lib/engines/ml/rounds';
import { combine, majorityAccuracy, outputs, type Rule } from '#lib/engines/ml/combine';
import { fruit, rounds as emRounds } from '../../../routes/unit-5/gaussian-mixture-models/fruit';
import { start, training } from '../../../routes/unit-5/k-nearest-neighbours/neighbours';
import { quantise, seascape } from '../../../routes/unit-5/k-means/palette';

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

	it('majority vote of 11 and 21 classifiers', () => {
		expect(majorityAccuracy(11, 0.7)).toBeCloseTo(0.922, 3);
		expect(majorityAccuracy(21, 0.7)).toBeCloseTo(0.974, 3);
	});

	it('AdaBoost: the votes for the errors 0.1, 0.3, 0.4 and 0.5', () => {
		const vote = (e: number) => Math.log((1 - e) / e);
		expect([0.1, 0.3, 0.4, 0.5].map((e) => vote(e).toFixed(3))).toEqual([
			'2.197',
			'0.847',
			'0.405',
			'0.000'
		]);
	});

	const seven = [
		[1, 1],
		[1.5, 2],
		[3, 4],
		[5, 7],
		[3.5, 5],
		[4.5, 5],
		[3.5, 4.5]
	];

	it('k-means: the distances and centroids for seven points', () => {
		const distances = (c: number[]) => seven.map((p) => euclidean(p, c).toFixed(2));
		expect(distances([1, 1])).toEqual(['0.00', '1.12', '3.61', '7.21', '4.72', '5.32', '4.30']);
		expect(distances([5, 7])).toEqual(['7.21', '6.10', '3.61', '0.00', '2.50', '2.06', '2.92']);
		const c1 = [5.5 / 3, 7 / 3];
		const c2 = [16.5 / 4, 21.5 / 4];
		expect(distances(c1)).toEqual(['1.57', '0.47', '2.03', '5.64', '3.14', '3.77', '2.73']);
		expect(distances(c2)).toEqual(['5.38', '4.28', '1.78', '1.85', '0.73', '0.53', '1.08']);
		const run = kMeans(seven, 2, Math.random, 10, [
			[1, 1],
			[5, 7]
		]);
		const last = run.steps.at(-1)!;
		expect(last.centroids.flat().map((v) => Number(v.toFixed(2)))).toEqual([1.25, 1.5, 3.9, 5.1]);
		expect(last.sse).toBeCloseTo(8.525, 8);
	});

	it('k-means: the smallest WCSS for seven points and K = 1 to 5', () => {
		const wcss = (labels: number[], k: number) =>
			Array.from({ length: k }, (_, c) => seven.filter((_p, i) => labels[i] === c))
				.filter((cluster) => cluster.length)
				.reduce((sum, cluster) => {
					const centre = [0, 1].map((d) => cluster.reduce((s, p) => s + p[d], 0) / cluster.length);
					return sum + cluster.reduce((s, p) => s + euclidean(p, centre) ** 2, 0);
				}, 0);
		const best = (k: number) => {
			let smallest = Infinity;
			for (let code = 0; code < k ** 7; code++) {
				const labels = seven.map((_, i) => Math.floor(code / k ** i) % k);
				smallest = Math.min(smallest, wcss(labels, k));
			}
			return smallest;
		};
		[37.07, 8.525, 2.5, 1.29].forEach((v, i) => expect(best(i + 1)).toBeCloseTo(v, 2));
		expect(wcss([0, 1, 2, 3, 4, 0, 4], 5)).toBeGreaterThan(0.67);
		expect(best(5)).toBeCloseTo(0.67, 2);
	});

	it('KNN: the point (4, 4) is B for K = 1 and A for K = 3 and 5', () => {
		const X = [
			[1, 2],
			[2, 3],
			[3, 1],
			[3, 3],
			[5, 4],
			[6, 6],
			[7, 7],
			[8, 6]
		];
		const y = [0, 0, 0, 0, 1, 1, 1, 1];
		expect(X.map((p) => Number(euclidean(p, [4, 4]).toFixed(2)))).toEqual([
			3.61, 2.24, 3.16, 1.41, 1, 2.83, 4.24, 4.47
		]);
		expect([1, 3, 5].map((k) => knn(X, y, [4, 4], k).label)).toEqual([1, 0, 0]);
	});

	it('EM: one round on 1, 2, 3 and 5', () => {
		const component = (mean: number) => ({ weight: 0.5, mean: [mean], variance: [1] });
		const steps = gmmEM(X1([1, 2, 3, 5]), [component(1), component(5)], 2);
		const first = steps[0].responsibilities.map((r) => r[0]);
		[1, 0.982, 0.5, 0].forEach((v, i) => expect(first[i]).toBeCloseTo(v, 3));
		const [a, b] = steps[1].components;
		expect([a.mean[0], b.mean[0]]).toEqual([expect.closeTo(1.8, 2), expect.closeTo(4.3, 2)]);
		expect([a.variance[0], b.variance[0]]).toEqual([
			expect.closeTo(0.57, 2),
			expect.closeTo(0.94, 2)
		]);
		expect([a.weight, b.weight]).toEqual([expect.closeTo(0.62, 2), expect.closeTo(0.38, 2)]);
		const logLikelihood = steps.map((s) => s.logLikelihood);
		[-8.236, -6.769].forEach((v, i) => expect(logLikelihood[i]).toBeCloseTo(v, 3));
	});
});
