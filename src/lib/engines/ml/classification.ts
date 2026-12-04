/**
 * Classifiers: logistic regression, naive Bayes, k-nearest neighbours and
 * support vector machines. Labels are 0 and 1 for binary methods.
 */
import {
	dot,
	euclidean,
	manhattanDist,
	mean,
	sigmoid,
	variance,
	type Mat,
	type Vec
} from './linalg';

export interface LogisticModel {
	w: Vec;
	history: { w: Vec; loss: number }[];
	predictProba(x: Vec): number;
}

/** Logistic regression by batch gradient descent on the cross-entropy loss */
export function logisticRegression(
	X: Mat,
	y: number[],
	rate = 0.1,
	epochs = 500,
	l2 = 0
): LogisticModel {
	const d = X[0].length;
	let w = new Array<number>(d + 1).fill(0);
	const p = (x: Vec) => sigmoid(w[0] + dot(w.slice(1), x));
	const loss = () =>
		-mean(
			y.map((t, i) => {
				const q = Math.min(Math.max(p(X[i]), 1e-12), 1 - 1e-12);
				return t * Math.log(q) + (1 - t) * Math.log(1 - q);
			})
		);
	const history = [{ w: w.slice(), loss: loss() }];
	for (let e = 0; e < epochs; e++) {
		const g = new Array<number>(d + 1).fill(0);
		X.forEach((x, i) => {
			const err = p(x) - y[i];
			g[0] += err;
			for (let j = 0; j < d; j++) g[j + 1] += err * x[j];
		});
		w = w.map((wj, j) => wj - rate * (g[j] / X.length + (j > 0 ? l2 * wj : 0)));
		history.push({ w: w.slice(), loss: loss() });
	}
	return { w, history, predictProba: (x) => sigmoid(w[0] + dot(w.slice(1), x)) };
}

export interface GaussianNB {
	classes: number[];
	priors: number[];
	means: number[][];
	variances: number[][];
	predictProba(x: Vec): number[];
	predict(x: Vec): number;
}

/** Gaussian naive Bayes: each feature is normal within each class, features independent given the class */
export function gaussianNaiveBayes(X: Mat, y: number[], smoothing = 1e-9): GaussianNB {
	const classes = [...new Set(y)].sort((a, b) => a - b);
	const priors = classes.map((c) => y.filter((t) => t === c).length / y.length);
	const rows = (c: number) => X.filter((_, i) => y[i] === c);
	const means = classes.map((c) => X[0].map((_, j) => mean(rows(c).map((r) => r[j]))));
	const variances = classes.map((c) =>
		X[0].map((_, j) => variance(rows(c).map((r) => r[j])) + smoothing)
	);
	const logLik = (x: Vec, k: number) =>
		Math.log(priors[k]) +
		x.reduce(
			(s, v, j) =>
				s -
				0.5 * Math.log(2 * Math.PI * variances[k][j]) -
				(v - means[k][j]) ** 2 / (2 * variances[k][j]),
			0
		);
	const predictProba = (x: Vec) => {
		const ls = classes.map((_, k) => logLik(x, k));
		const m = Math.max(...ls);
		const es = ls.map((l) => Math.exp(l - m));
		const s = es.reduce((a, b) => a + b, 0);
		return es.map((e) => e / s);
	};
	return {
		classes,
		priors,
		means,
		variances,
		predictProba,
		predict: (x) => classes[predictProba(x).indexOf(Math.max(...predictProba(x)))]
	};
}

/** Categorical naive Bayes with Laplace (add-k) smoothing, for tables such as play tennis */
export function categoricalNaiveBayes(rows: Record<string, string>[], target: string, k = 0) {
	const features = Object.keys(rows[0]).filter((f) => f !== target);
	const classes = [...new Set(rows.map((r) => r[target]))];
	const count = (c: string) => rows.filter((r) => r[target] === c).length;
	const values = (f: string) => [...new Set(rows.map((r) => r[f]))];
	const likelihood = (f: string, v: string, c: string) =>
		(rows.filter((r) => r[target] === c && r[f] === v).length + k) /
		(count(c) + k * values(f).length);
	const score = (x: Record<string, string>, c: string) =>
		(count(c) / rows.length) *
		features.reduce((p, f) => (f in x ? p * likelihood(f, x[f], c) : p), 1);
	return {
		classes,
		likelihood,
		/** Unnormalised P(c) Π P(xj | c) for each class, and the normalised posterior */
		explain(x: Record<string, string>) {
			const scores = classes.map((c) => score(x, c));
			const s = scores.reduce((a, b) => a + b, 0);
			return classes.map((c, i) => ({ c, score: scores[i], posterior: scores[i] / s }));
		},
		predict(x: Record<string, string>) {
			const e = this.explain(x);
			return e.reduce((b, r) => (r.score > b.score ? r : b)).c;
		}
	};
}

export type Distance = 'euclidean' | 'manhattan';

/** k-nearest neighbours: majority vote of the k closest training points (ties go to the nearest) */
export function knn(X: Mat, y: number[], x: Vec, k: number, distance: Distance = 'euclidean') {
	const d = distance === 'euclidean' ? euclidean : manhattanDist;
	const neighbours = X.map((p, i) => ({ i, d: d(p, x), label: y[i] }))
		.sort((a, b) => a.d - b.d)
		.slice(0, k);
	const votes = new Map<number, number>();
	neighbours.forEach((n) => votes.set(n.label, (votes.get(n.label) ?? 0) + 1));
	const top = Math.max(...votes.values());
	const label = neighbours.find((n) => votes.get(n.label) === top)!.label;
	return { label, neighbours, votes: Object.fromEntries(votes) };
}

export type Kernel = (a: Vec, b: Vec) => number;
export const linearKernel: Kernel = dot;
export const rbfKernel =
	(gamma: number): Kernel =>
	(a, b) =>
		Math.exp(-gamma * a.reduce((s, x, i) => s + (x - b[i]) ** 2, 0));

export interface SvmModel {
	alphas: number[];
	b: number;
	/** Indices of the support vectors (alpha > 0) */
	support: number[];
	decision(x: Vec): number;
	/** Weight vector, for the linear kernel only */
	w?: Vec;
}

/**
 * Soft-margin SVM trained with the simplified SMO algorithm. Labels must be
 * −1 and +1. C trades margin width against training errors.
 */
export function svm(
	X: Mat,
	y: number[],
	C = 1,
	kernel: Kernel = linearKernel,
	rand: () => number = Math.random,
	tol = 1e-3,
	maxPasses = 20
): SvmModel {
	const n = X.length;
	const alphas = new Array<number>(n).fill(0);
	let b = 0;
	const K = X.map((a) => X.map((c) => kernel(a, c)));
	const f = (i: number) => alphas.reduce((s, a, j) => s + a * y[j] * K[j][i], 0) + b;
	let passes = 0;
	let guard = 0;
	while (passes < maxPasses && guard++ < 5000) {
		let changed = 0;
		for (let i = 0; i < n; i++) {
			const Ei = f(i) - y[i];
			if ((y[i] * Ei < -tol && alphas[i] < C) || (y[i] * Ei > tol && alphas[i] > 0)) {
				let j = Math.floor(rand() * (n - 1));
				if (j >= i) j++;
				const Ej = f(j) - y[j];
				const ai = alphas[i];
				const aj = alphas[j];
				const L = y[i] !== y[j] ? Math.max(0, aj - ai) : Math.max(0, ai + aj - C);
				const H = y[i] !== y[j] ? Math.min(C, C + aj - ai) : Math.min(C, ai + aj);
				if (L === H) continue;
				const eta = 2 * K[i][j] - K[i][i] - K[j][j];
				if (eta >= 0) continue;
				let ajNew = aj - (y[j] * (Ei - Ej)) / eta;
				ajNew = Math.min(H, Math.max(L, ajNew));
				if (Math.abs(ajNew - aj) < 1e-5) continue;
				const aiNew = ai + y[i] * y[j] * (aj - ajNew);
				const b1 = b - Ei - y[i] * (aiNew - ai) * K[i][i] - y[j] * (ajNew - aj) * K[i][j];
				const b2 = b - Ej - y[i] * (aiNew - ai) * K[i][j] - y[j] * (ajNew - aj) * K[j][j];
				alphas[i] = aiNew;
				alphas[j] = ajNew;
				b = aiNew > 0 && aiNew < C ? b1 : ajNew > 0 && ajNew < C ? b2 : (b1 + b2) / 2;
				changed++;
			}
		}
		passes = changed === 0 ? passes + 1 : 0;
	}
	const support = alphas.flatMap((a, i) => (a > 1e-6 ? [i] : []));
	const decision = (x: Vec) =>
		support.reduce((s, i) => s + alphas[i] * y[i] * kernel(X[i], x), 0) + b;
	const w =
		kernel === linearKernel
			? X[0].map((_, j) => support.reduce((s, i) => s + alphas[i] * y[i] * X[i][j], 0))
			: undefined;
	return { alphas, b, support, decision, w };
}
