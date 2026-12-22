import { gmmEM, type GmmStep } from '#lib/engines/ml';
import { mulberry32, normal } from '#lib/viz/core/random';

/** Weights in grams of 60 lemons (about 90 g) and 90 apples (about 155 g) */
export const fruit: number[] = (() => {
	const g = normal(mulberry32(11));
	return [
		...Array.from({ length: 60 }, () => 90 + 13 * g()),
		...Array.from({ length: 90 }, () => 155 + 15 * g())
	];
})();

/** EM from a poor start, so that the change is easy to see */
const all = gmmEM(
	fruit.map((x) => [x]),
	[
		{ weight: 0.5, mean: [100], variance: [400] },
		{ weight: 0.5, mean: [130], variance: [400] }
	],
	25
);
/** Stop when the log likelihood changes by less than 0.05 */
const end = all.findIndex((r, i) => i > 0 && r.logLikelihood - all[i - 1].logLikelihood < 0.05);
export const rounds: GmmStep[] = end > 0 ? all.slice(0, end + 1) : all;

export const density = (x: number, mean: number, variance: number) =>
	Math.exp(-((x - mean) ** 2) / (2 * variance)) / Math.sqrt(2 * Math.PI * variance);

/** Responsibility of component k for a value x */
export function responsibility(step: GmmStep, x: number, k: number): number {
	const p = step.components.map((c) => c.weight * density(x, c.mean[0], c.variance[0]));
	return p[k] / p.reduce((a, b) => a + b, 0);
}
