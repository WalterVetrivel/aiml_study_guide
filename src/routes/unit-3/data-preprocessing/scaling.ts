/** Feature scaling for one column of numbers */
import { mean, variance } from '#lib/engines/ml';

export function normalise(xs: number[]): number[] {
	const min = Math.min(...xs);
	const max = Math.max(...xs);
	return xs.map((x) => (x - min) / (max - min));
}

export function standardise(xs: number[]): number[] {
	const mu = mean(xs);
	const sd = Math.sqrt(variance(xs));
	return xs.map((x) => (x - mu) / sd);
}
