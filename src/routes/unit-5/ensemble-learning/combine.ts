/** Rules for combining the outputs of several learners, and the accuracy of a majority vote. */

export type Rule = 'sum' | 'weighted' | 'median' | 'min' | 'max' | 'product';

export const RULES: { value: Rule; label: string }[] = [
	{ value: 'sum', label: 'Sum (average)' },
	{ value: 'weighted', label: 'Weighted sum (0.5, 0.3, 0.2)' },
	{ value: 'median', label: 'Median' },
	{ value: 'min', label: 'Minimum' },
	{ value: 'max', label: 'Maximum' },
	{ value: 'product', label: 'Product' }
];

/** Each row is one learner and each column is one class */
export const outputs = [
	[0.2, 0.5, 0.3],
	[0, 0.6, 0.4],
	[0.4, 0.4, 0.2]
];

export const weights = [0.5, 0.3, 0.2];

export function combine(votes: number[], rule: Rule): number {
	const sorted = [...votes].sort((a, b) => a - b);
	const middle = Math.floor(sorted.length / 2);
	switch (rule) {
		case 'sum':
			return votes.reduce((a, b) => a + b, 0) / votes.length;
		case 'weighted':
			return votes.reduce((s, v, j) => s + v * weights[j], 0);
		case 'median':
			return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
		case 'min':
			return sorted[0];
		case 'max':
			return sorted[sorted.length - 1];
		case 'product':
			return votes.reduce((a, b) => a * b, 1);
	}
}

/** Probability that more than half of n independent voters are correct. n must be odd. */
export function majorityAccuracy(n: number, p: number): number {
	let total = 0;
	let choose = 1;
	for (let k = 0; k <= n; k++) {
		if (k > n / 2) total += choose * p ** k * (1 - p) ** (n - k);
		choose = (choose * (n - k)) / (k + 1);
	}
	return total;
}
