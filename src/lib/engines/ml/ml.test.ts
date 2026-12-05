import { describe, expect, it } from 'vitest';
import { mulberry32 } from '#lib/viz/core/random';
import { inverse, matmul, symmetricEigen } from './linalg';
import {
	gradientDescent,
	lasso,
	leastSquares,
	ridge,
	bayesianLinearRegression
} from './regression';
import {
	categoricalNaiveBayes,
	gaussianNaiveBayes,
	knn,
	logisticRegression,
	rbfKernel,
	svm
} from './classification';
import {
	buildTree,
	classify,
	entropy,
	gainRatio,
	informationGain,
	playTennis,
	playTennisAttributes,
	scoreAttributes,
	treeDepth
} from './trees';
import { adaBoost, bagging, majorityVote, randomForest } from './ensembles';
import { apriori, associationRules, basket, gmmEM, kMeans, pca } from './unsupervised';
import { auc, classificationMetrics, confusion, kFold, regressionMetrics, roc } from './metrics';

describe('linear algebra', () => {
	it('inverts a matrix', () => {
		const A = [
			[4, 7],
			[2, 6]
		];
		const I = matmul(A, inverse(A));
		expect(I[0][0]).toBeCloseTo(1);
		expect(I[0][1]).toBeCloseTo(0);
	});
	it('finds eigenvalues of a symmetric matrix', () => {
		const { values } = symmetricEigen([
			[2, 1],
			[1, 2]
		]);
		expect(values.sort()).toEqual([expect.closeTo(1), expect.closeTo(3)]);
	});
});

describe('regression', () => {
	const X = [[0], [1], [2], [3], [4]];
	const y = [1, 3, 5, 7, 9];
	it('least squares recovers y = 1 + 2x', () => {
		const w = leastSquares(X, y);
		expect(w[0]).toBeCloseTo(1);
		expect(w[1]).toBeCloseTo(2);
	});
	it('ridge and lasso shrink the slope', () => {
		expect(Math.abs(ridge(X, y, 10)[1])).toBeLessThan(2);
		expect(Math.abs(lasso(X, y, 5)[1])).toBeLessThan(2);
	});
	it('gradient descent variants approach the least squares answer', () => {
		for (const variant of ['batch', 'sgd', 'mini-batch'] as const) {
			const { w } = gradientDescent(X, y, {
				rate: 0.02,
				epochs: 400,
				variant,
				batchSize: 2,
				rand: mulberry32(3)
			});
			expect(w[1]).toBeCloseTo(2, 1);
		}
		const m = gradientDescent(X, y, { rate: 0.01, epochs: 200, variant: 'batch', momentum: 0.9 });
		expect(m.w[1]).toBeCloseTo(2, 1);
	});
	it('Bayesian regression gives larger variance away from the data', () => {
		const b = bayesianLinearRegression(X, y, 1, 25);
		expect(b.predict([20]).variance).toBeGreaterThan(b.predict([2]).variance);
	});
});

describe('classifiers', () => {
	const X = [[1], [2], [3], [6], [7], [8]];
	const y = [0, 0, 0, 1, 1, 1];
	it('logistic regression separates the classes', () => {
		const m = logisticRegression(X, y, 0.5, 2000);
		expect(m.predictProba([1])).toBeLessThan(0.1);
		expect(m.predictProba([8])).toBeGreaterThan(0.9);
		expect(m.history.at(-1)!.loss).toBeLessThan(m.history[0].loss);
	});
	it('Gaussian naive Bayes and kNN predict the right class', () => {
		expect(gaussianNaiveBayes(X, y).predict([7.5])).toBe(1);
		expect(knn(X, y, [2.4], 3).label).toBe(0);
	});
	it('categorical naive Bayes on play tennis', () => {
		const nb = categoricalNaiveBayes(playTennis, 'Play', 0);
		expect(
			nb.predict({ Outlook: 'Sunny', Temperature: 'Cool', Humidity: 'High', Wind: 'Strong' })
		).toBe('No');
	});
	it('SVM finds a separating line and an RBF boundary', () => {
		const ys = y.map((t) => (t ? 1 : -1));
		const m = svm(X, ys, 10, undefined, mulberry32(1));
		ys.forEach((t, i) => expect(Math.sign(m.decision(X[i]))).toBe(t));
		const Xr = [
			[0, 0],
			[0.2, 0.1],
			[-0.1, 0.2],
			[2, 0],
			[-2, 0],
			[0, 2],
			[0, -2]
		];
		const yr = [1, 1, 1, -1, -1, -1, -1];
		const r = svm(Xr, yr, 10, rbfKernel(0.5), mulberry32(2));
		yr.forEach((t, i) => expect(Math.sign(r.decision(Xr[i]))).toBe(t));
	});
});

describe('decision trees', () => {
	it('play tennis entropy and gains match the textbook', () => {
		expect(entropy(playTennis, 'Play')).toBeCloseTo(0.94, 3);
		expect(informationGain(playTennis, 'Outlook', 'Play')).toBeCloseTo(0.247, 3);
		expect(informationGain(playTennis, 'Humidity', 'Play')).toBeCloseTo(0.151, 2);
		expect(informationGain(playTennis, 'Wind', 'Play')).toBeCloseTo(0.048, 2);
		expect(gainRatio(playTennis, 'Outlook', 'Play')).toBeCloseTo(0.156, 2);
	});
	it('ID3 picks Outlook at the root and fits the data', () => {
		const t = buildTree(playTennis, playTennisAttributes, 'Play', { criterion: 'id3' });
		expect(t.kind === 'split' && t.attribute).toBe('Outlook');
		playTennis.forEach((r) => expect(classify(t, r)).toBe(r.Play));
		expect(treeDepth(t)).toBe(2);
	});
	it('CART makes binary splits', () => {
		const best = scoreAttributes(playTennis, playTennisAttributes, 'Play', 'cart')[0];
		expect(best.attribute).toBe('Outlook');
		expect(best.value).toBe('Overcast');
		const t = buildTree(playTennis, playTennisAttributes, 'Play', { criterion: 'cart' });
		playTennis.forEach((r) => expect(classify(t, r)).toBe(r.Play));
	});
	it('C4.5 runs and depth limit makes a stump', () => {
		const t = buildTree(playTennis, playTennisAttributes, 'Play', {
			criterion: 'c45',
			maxDepth: 1
		});
		expect(treeDepth(t)).toBe(1);
	});
});

describe('ensembles', () => {
	it('majority vote', () => expect(majorityVote(['a', 'b', 'b'])).toBe('b'));
	it('bagging and random forest fit play tennis well', () => {
		for (const f of [
			bagging(playTennis, playTennisAttributes, 'Play', 25, mulberry32(7)),
			randomForest(playTennis, playTennisAttributes, 'Play', 25, mulberry32(8))
		]) {
			const right = playTennis.filter((r) => f.predict(r) === r.Play).length;
			expect(right).toBeGreaterThanOrEqual(11);
		}
	});
	it('AdaBoost reaches zero training error where one stump cannot', () => {
		const X = [[1], [2], [3], [4], [5], [6]];
		const y = [1, 1, -1, -1, 1, 1];
		const b = adaBoost(X, y, 10);
		expect(b.rounds[0].error).toBeGreaterThan(0);
		X.forEach((x, i) => expect(b.predict(x)).toBe(y[i]));
	});
});

describe('unsupervised', () => {
	const X = [
		[1, 1],
		[1.5, 2],
		[1, 1.5],
		[8, 8],
		[9, 8.5],
		[8.5, 9]
	];
	it('k-means finds two clusters and SSE never rises', () => {
		const r = kMeans(X, 2, mulberry32(1), 20, [
			[1, 1],
			[1.5, 2]
		]);
		expect(new Set(r.assignments.slice(0, 3)).size).toBe(1);
		expect(r.assignments[0]).not.toBe(r.assignments[3]);
		for (let i = 1; i < r.steps.length; i++)
			expect(r.steps[i].sse).toBeLessThanOrEqual(r.steps[i - 1].sse + 1e-9);
	});
	it('GMM EM increases the log likelihood', () => {
		const steps = gmmEM(X, [
			{ weight: 0.5, mean: [0, 0], variance: [4, 4] },
			{ weight: 0.5, mean: [5, 5], variance: [4, 4] }
		]);
		for (let i = 1; i < steps.length; i++)
			expect(steps[i].logLikelihood).toBeGreaterThanOrEqual(steps[i - 1].logLikelihood - 1e-6);
		expect(steps.at(-1)!.components[1].mean[0]).toBeCloseTo(8.5, 1);
	});
	it('PCA finds the main direction', () => {
		const P = [
			[0, 0],
			[1, 1],
			[2, 2],
			[3, 3.1],
			[4, 3.9]
		];
		const r = pca(P);
		expect(r.explainedRatio[0]).toBeGreaterThan(0.99);
		expect(r.components[0][0]).toBeCloseTo(Math.SQRT1_2, 1);
	});
	it('Apriori finds frequent itemsets and rules', () => {
		const { frequent, levels } = apriori(basket, 0.375);
		expect(frequent.get('bread|butter')).toBeCloseTo(0.5);
		expect(levels.length).toBeGreaterThanOrEqual(2);
		const rules = associationRules(frequent, 0.6);
		expect(rules.length).toBeGreaterThan(0);
		rules.forEach((r) => expect(r.confidence).toBeGreaterThanOrEqual(0.6));
	});
});

describe('metrics', () => {
	it('confusion matrix and scores', () => {
		const c = confusion([1, 1, 0, 0, 1], [1, 0, 0, 1, 1]);
		expect(c).toEqual({ tp: 2, fp: 1, tn: 1, fn: 1 });
		const m = classificationMetrics(c);
		expect(m.precision).toBeCloseTo(2 / 3);
		expect(m.recall).toBeCloseTo(2 / 3);
		expect(m.f1).toBeCloseTo(2 / 3);
	});
	it('ROC AUC is 1 for a perfect ranking and 0.5-ish for a mixed one', () => {
		expect(auc(roc([1, 1, 0, 0], [0.9, 0.8, 0.3, 0.1]))).toBeCloseTo(1);
		expect(auc(roc([1, 0, 1, 0], [0.9, 0.8, 0.3, 0.1]))).toBeCloseTo(0.75);
	});
	it('regression metrics and k-fold', () => {
		const r = regressionMetrics([1, 2, 3], [1, 2, 4]);
		expect(r.mae).toBeCloseTo(1 / 3);
		expect(r.r2).toBeCloseTo(0.5);
		const f = kFold(10, 5);
		expect(f).toHaveLength(5);
		expect(f[0].test.length + f[0].train.length).toBe(10);
	});
});
