/**
 * Ensembles: majority voting, bagging, random forest (on categorical trees) and AdaBoost
 * (with decision stumps on numeric features).
 */
import { buildTree, classify, type Row, type TreeNode, type TreeOptions } from './trees';

export function majorityVote(labels: string[]): string {
	const c = new Map<string, number>();
	for (const l of labels) c.set(l, (c.get(l) ?? 0) + 1);
	return [...c].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0][0];
}

export function bootstrap<T>(rows: T[], rand: () => number): T[] {
	return rows.map(() => rows[Math.floor(rand() * rows.length)]);
}

export interface Forest {
	trees: TreeNode[];
	/** Attributes each tree was allowed to use. */
	features: string[][];
	predict: (row: Row) => string;
}

/** Bagging when featuresPerTree is undefined; random forest when it is set. */
export function bagging(
	rows: Row[],
	attributes: string[],
	target: string,
	nTrees: number,
	rand: () => number,
	o: TreeOptions = { criterion: 'id3' },
	featuresPerTree?: number
): Forest {
	const trees: TreeNode[] = [];
	const features: string[][] = [];
	for (let t = 0; t < nTrees; t++) {
		let attrs = attributes;
		if (featuresPerTree !== undefined) {
			attrs = [...attributes].sort(() => rand() - 0.5).slice(0, featuresPerTree);
		}
		features.push(attrs);
		trees.push(buildTree(bootstrap(rows, rand), attrs, target, o));
	}
	return { trees, features, predict: (row) => majorityVote(trees.map((tr) => classify(tr, row))) };
}

export const randomForest = (
	rows: Row[],
	attributes: string[],
	target: string,
	nTrees: number,
	rand: () => number,
	o: TreeOptions = { criterion: 'cart' }
) =>
	bagging(
		rows,
		attributes,
		target,
		nTrees,
		rand,
		o,
		Math.max(1, Math.round(Math.sqrt(attributes.length)))
	);

/* ---------------- AdaBoost ---------------- */

export interface Stump {
	feature: number;
	threshold: number;
	/** +1: predict +1 when x > threshold. -1: the reverse. */
	polarity: 1 | -1;
}

export const stumpPredict = (s: Stump, x: number[]) =>
	x[s.feature] > s.threshold ? s.polarity : -s.polarity;

export interface BoostRound {
	stump: Stump;
	error: number;
	alpha: number;
	/** Weights before this round. */
	weights: number[];
}

/** Labels must be +1 or -1. */
export function adaBoost(
	X: number[][],
	y: number[],
	rounds: number
): { rounds: BoostRound[]; predict: (x: number[]) => number; score: (x: number[]) => number } {
	const n = X.length;
	let w = new Array<number>(n).fill(1 / n);
	const out: BoostRound[] = [];
	for (let t = 0; t < rounds; t++) {
		let best: { stump: Stump; error: number } | null = null;
		for (let f = 0; f < X[0].length; f++) {
			const vals = [...new Set(X.map((r) => r[f]))].sort((a, b) => a - b);
			const cuts = [vals[0] - 1, ...vals.slice(0, -1).map((v, i) => (v + vals[i + 1]) / 2)];
			for (const threshold of cuts)
				for (const polarity of [1, -1] as const) {
					const stump = { feature: f, threshold, polarity };
					const error = X.reduce((s, x, i) => s + (stumpPredict(stump, x) !== y[i] ? w[i] : 0), 0);
					if (!best || error < best.error - 1e-12) best = { stump, error };
				}
		}
		const error = Math.min(Math.max(best!.error, 1e-10), 1 - 1e-10);
		const alpha = 0.5 * Math.log((1 - error) / error);
		out.push({ stump: best!.stump, error: best!.error, alpha, weights: w });
		const next = w.map((wi, i) => wi * Math.exp(-alpha * y[i] * stumpPredict(best!.stump, X[i])));
		const z = next.reduce((a, b) => a + b, 0);
		w = next.map((v) => v / z);
		if (best!.error < 1e-10) break;
	}
	const score = (x: number[]) => out.reduce((s, r) => s + r.alpha * stumpPredict(r.stump, x), 0);
	return { rounds: out, score, predict: (x) => (score(x) >= 0 ? 1 : -1) };
}
