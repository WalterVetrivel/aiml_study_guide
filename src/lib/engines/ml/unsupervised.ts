/** Unsupervised learning: k-means, Gaussian mixture EM, PCA and Apriori. */
import { euclidean, mean, symmetricEigen, transpose, type Mat, type Vec } from './linalg';

/* ---------------- k-means ---------------- */

export interface KMeansStep {
	centroids: Vec[];
	assignments: number[];
	/** Sum of squared distances to the assigned centroid. */
	sse: number;
	phase: 'init' | 'assign' | 'update';
}

function assign(X: Mat, C: Vec[]): number[] {
	return X.map((x) => {
		let best = 0;
		for (let k = 1; k < C.length; k++) if (euclidean(x, C[k]) < euclidean(x, C[best])) best = k;
		return best;
	});
}

const sseOf = (X: Mat, C: Vec[], a: number[]) =>
	X.reduce((s, x, i) => s + euclidean(x, C[a[i]]) ** 2, 0);

export function kMeans(
	X: Mat,
	k: number,
	rand: () => number,
	maxIterations = 50,
	init?: Vec[]
): { steps: KMeansStep[]; centroids: Vec[]; assignments: number[] } {
	let C: Vec[] = init ? init.map((c) => [...c]) : [];
	if (!init) {
		const idx = new Set<number>();
		while (idx.size < Math.min(k, X.length)) idx.add(Math.floor(rand() * X.length));
		C = [...idx].map((i) => [...X[i]]);
	}
	let a = assign(X, C);
	const steps: KMeansStep[] = [
		{ centroids: C.map((c) => [...c]), assignments: a, sse: sseOf(X, C, a), phase: 'init' }
	];
	for (let it = 0; it < maxIterations; it++) {
		a = assign(X, C);
		steps.push({
			centroids: C.map((c) => [...c]),
			assignments: a,
			sse: sseOf(X, C, a),
			phase: 'assign'
		});
		const next = C.map((c, j) => {
			const members = X.filter((_, i) => a[i] === j);
			return members.length ? c.map((_, d) => mean(members.map((m) => m[d]))) : c;
		});
		const moved = next.some((c, j) => euclidean(c, C[j]) > 1e-9);
		C = next;
		steps.push({
			centroids: C.map((c) => [...c]),
			assignments: a,
			sse: sseOf(X, C, a),
			phase: 'update'
		});
		if (!moved) break;
	}
	return { steps, centroids: C, assignments: assign(X, C) };
}

/* ---------------- Gaussian mixture (1-D and diagonal 2-D) ---------------- */

export interface GmmComponent {
	weight: number;
	mean: Vec;
	/** Diagonal variances. */
	variance: Vec;
}

export interface GmmStep {
	components: GmmComponent[];
	responsibilities: number[][];
	logLikelihood: number;
}

const gaussDiag = (x: Vec, c: GmmComponent) =>
	x.reduce(
		(p, xi, d) =>
			(p * Math.exp(-((xi - c.mean[d]) ** 2) / (2 * c.variance[d]))) /
			Math.sqrt(2 * Math.PI * c.variance[d]),
		1
	);

export function gmmEM(
	X: Mat,
	init: GmmComponent[],
	iterations = 30,
	minVariance = 1e-3
): GmmStep[] {
	let comps = init.map((c) => ({ weight: c.weight, mean: [...c.mean], variance: [...c.variance] }));
	const steps: GmmStep[] = [];
	for (let it = 0; it <= iterations; it++) {
		// E step
		let ll = 0;
		const R = X.map((x) => {
			const p = comps.map((c) => c.weight * gaussDiag(x, c));
			const s = p.reduce((a, b) => a + b, 0) || 1e-300;
			ll += Math.log(s);
			return p.map((v) => v / s);
		});
		steps.push({
			components: comps.map((c) => ({ ...c, mean: [...c.mean], variance: [...c.variance] })),
			responsibilities: R,
			logLikelihood: ll
		});
		if (it === iterations) break;
		// M step
		comps = comps.map((_, k) => {
			const nk = R.reduce((s, r) => s + r[k], 0) || 1e-12;
			const mu = X[0].map((_, d) => X.reduce((s, x, i) => s + R[i][k] * x[d], 0) / nk);
			const v = X[0].map((_, d) =>
				Math.max(minVariance, X.reduce((s, x, i) => s + R[i][k] * (x[d] - mu[d]) ** 2, 0) / nk)
			);
			return { weight: nk / X.length, mean: mu, variance: v };
		});
		if (
			steps.length > 1 &&
			Math.abs(steps[steps.length - 1].logLikelihood - steps[steps.length - 2].logLikelihood) < 1e-8
		)
			break;
	}
	return steps;
}

/* ---------------- PCA ---------------- */

export interface PcaResult {
	mean: Vec;
	/** Principal directions as rows, largest variance first. */
	components: Mat;
	/** Variance along each component. */
	variances: number[];
	explainedRatio: number[];
	project: (x: Vec, k?: number) => Vec;
}

export function covariance(X: Mat): Mat {
	const mu = X[0].map((_, d) => mean(X.map((x) => x[d])));
	const C = X[0].map(() => X[0].map(() => 0));
	for (const x of X)
		for (let i = 0; i < mu.length; i++)
			for (let j = 0; j < mu.length; j++)
				C[i][j] += ((x[i] - mu[i]) * (x[j] - mu[j])) / (X.length - 1);
	return C;
}

export function pca(X: Mat): PcaResult {
	const mu = X[0].map((_, d) => mean(X.map((x) => x[d])));
	const { values, vectors } = symmetricEigen(covariance(X));
	const cols = transpose(vectors);
	const order = values.map((v, i) => [v, i] as const).sort((a, b) => b[0] - a[0]);
	const components = order.map(([, i]) => {
		const v = cols[i];
		// Fix the sign so the largest entry is positive.
		const big = v.reduce((m, x, j) => (Math.abs(x) > Math.abs(v[m]) ? j : m), 0);
		return v[big] < 0 ? v.map((x) => -x) : v;
	});
	const variances = order.map(([v]) => Math.max(0, v));
	const total = variances.reduce((a, b) => a + b, 0) || 1;
	return {
		mean: mu,
		components,
		variances,
		explainedRatio: variances.map((v) => v / total),
		project: (x, k = components.length) =>
			components.slice(0, k).map((c) => c.reduce((s, ci, d) => s + ci * (x[d] - mu[d]), 0))
	};
}

/* ---------------- Apriori ---------------- */

export interface ItemsetLevel {
	k: number;
	candidates: { items: string[]; support: number }[];
	frequent: { items: string[]; support: number }[];
}

export interface Rule {
	antecedent: string[];
	consequent: string[];
	support: number;
	confidence: number;
	lift: number;
}

const key = (s: string[]) => s.join('|');

export function apriori(
	transactions: string[][],
	minSupport: number
): { levels: ItemsetLevel[]; frequent: Map<string, number> } {
	const n = transactions.length;
	const sets = transactions.map((t) => new Set(t));
	const supportOf = (items: string[]) =>
		sets.filter((s) => items.every((i) => s.has(i))).length / n;
	const frequent = new Map<string, number>();
	const levels: ItemsetLevel[] = [];
	let candidates: string[][] = [...new Set(transactions.flat())].sort().map((i) => [i]);
	for (let k = 1; candidates.length; k++) {
		const scored = candidates.map((items) => ({ items, support: supportOf(items) }));
		const keep = scored.filter((c) => c.support >= minSupport - 1e-12);
		levels.push({ k, candidates: scored, frequent: keep });
		for (const c of keep) frequent.set(key(c.items), c.support);
		// Join step plus prune step.
		const next: string[][] = [];
		for (let i = 0; i < keep.length; i++)
			for (let j = i + 1; j < keep.length; j++) {
				const a = keep[i].items;
				const b = keep[j].items;
				if (a.slice(0, -1).every((x, d) => x === b[d]) && a[k - 1] < b[k - 1]) {
					const cand = [...a, b[k - 1]];
					const allSubsetsFrequent = cand.every((_, d) =>
						frequent.has(key(cand.filter((__, e) => e !== d)))
					);
					if (allSubsetsFrequent) next.push(cand);
				}
			}
		candidates = next;
	}
	return { levels, frequent };
}

export function associationRules(frequent: Map<string, number>, minConfidence: number): Rule[] {
	const rules: Rule[] = [];
	for (const [k, support] of frequent) {
		const items = k.split('|');
		if (items.length < 2) continue;
		const m = items.length;
		for (let mask = 1; mask < (1 << m) - 1; mask++) {
			const antecedent = items.filter((_, i) => mask & (1 << i));
			const consequent = items.filter((_, i) => !(mask & (1 << i)));
			const confidence = support / frequent.get(key(antecedent))!;
			const lift = confidence / frequent.get(key(consequent))!;
			if (confidence >= minConfidence - 1e-12)
				rules.push({ antecedent, consequent, support, confidence, lift });
		}
	}
	return rules.sort((a, b) => b.confidence - a.confidence || b.support - a.support);
}

/** A small shop basket example. */
export const basket: string[][] = [
	['bread', 'milk'],
	['bread', 'butter', 'eggs', 'milk'],
	['butter', 'eggs', 'milk'],
	['bread', 'butter', 'milk'],
	['bread', 'butter', 'eggs'],
	['bread', 'butter', 'milk'],
	['bread', 'eggs'],
	['butter', 'milk']
];
