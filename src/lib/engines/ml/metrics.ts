/** Evaluation: confusion matrix, precision, recall, F1, ROC and AUC, regression metrics and k-fold splits. */

export interface Confusion {
	tp: number;
	fp: number;
	tn: number;
	fn: number;
}

export function confusion(actual: number[], predicted: number[], positive = 1): Confusion {
	const c = { tp: 0, fp: 0, tn: 0, fn: 0 };
	actual.forEach((a, i) => {
		const p = predicted[i];
		if (p === positive) {
			if (a === positive) c.tp++;
			else c.fp++;
		} else if (a === positive) c.fn++;
		else c.tn++;
	});
	return c;
}

const div = (a: number, b: number) => (b === 0 ? 0 : a / b);

export function classificationMetrics(c: Confusion) {
	const precision = div(c.tp, c.tp + c.fp);
	const recall = div(c.tp, c.tp + c.fn);
	return {
		accuracy: div(c.tp + c.tn, c.tp + c.tn + c.fp + c.fn),
		precision,
		recall,
		specificity: div(c.tn, c.tn + c.fp),
		f1: div(2 * precision * recall, precision + recall),
		fpr: div(c.fp, c.fp + c.tn)
	};
}

export interface RocPoint {
	threshold: number;
	fpr: number;
	tpr: number;
}

/** ROC curve from scores, where a higher score means "more likely positive". */
export function roc(actual: number[], scores: number[], positive = 1): RocPoint[] {
	const thresholds = [Infinity, ...[...new Set(scores)].sort((a, b) => b - a)];
	return thresholds.map((t) => {
		const c = confusion(
			actual,
			scores.map((s) => (s >= t ? positive : -positive)),
			positive
		);
		return { threshold: t, tpr: div(c.tp, c.tp + c.fn), fpr: div(c.fp, c.fp + c.tn) };
	});
}

/** Area under the ROC curve by the trapezium rule. */
export function auc(points: RocPoint[]): number {
	const p = [...points].sort((a, b) => a.fpr - b.fpr || a.tpr - b.tpr);
	let s = 0;
	for (let i = 1; i < p.length; i++)
		s += ((p[i].fpr - p[i - 1].fpr) * (p[i].tpr + p[i - 1].tpr)) / 2;
	return s;
}

export function regressionMetrics(y: number[], yhat: number[]) {
	const n = y.length;
	const mean = y.reduce((a, b) => a + b, 0) / n;
	const sse = y.reduce((s, v, i) => s + (v - yhat[i]) ** 2, 0);
	const sst = y.reduce((s, v) => s + (v - mean) ** 2, 0);
	return {
		mae: y.reduce((s, v, i) => s + Math.abs(v - yhat[i]), 0) / n,
		mse: sse / n,
		rmse: Math.sqrt(sse / n),
		r2: sst === 0 ? 0 : 1 - sse / sst
	};
}

/** Index folds for k-fold cross-validation, in order (shuffle first if needed). */
export function kFold(n: number, k: number): { train: number[]; test: number[] }[] {
	const idx = Array.from({ length: n }, (_, i) => i);
	const folds: number[][] = Array.from({ length: k }, () => []);
	idx.forEach((i) => folds[i % k].push(i));
	return folds.map((test) => ({ test, train: idx.filter((i) => !test.includes(i)) }));
}

export function shuffle<T>(xs: T[], rand: () => number): T[] {
	const a = [...xs];
	for (let i = a.length - 1; i > 0; i--) {
		const j = Math.floor(rand() * (i + 1));
		[a[i], a[j]] = [a[j], a[i]];
	}
	return a;
}

/** Train and test split that keeps the given fraction for testing. */
export function trainTestSplit<T>(
	xs: T[],
	testFraction: number,
	rand: () => number
): { train: T[]; test: T[] } {
	const s = shuffle(xs, rand);
	const cut = Math.round(s.length * (1 - testFraction));
	return { train: s.slice(0, cut), test: s.slice(cut) };
}
