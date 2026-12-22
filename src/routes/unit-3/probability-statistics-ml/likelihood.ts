/** The Gaussian distribution and its maximum likelihood estimates */
import { mean, variance } from '#lib/engines/ml';

export const gaussian = (x: number, mu: number, sd: number) =>
	Math.exp(-((x - mu) ** 2) / (2 * sd * sd)) / (Math.sqrt(2 * Math.PI) * sd);

export const logLikelihood = (xs: number[], mu: number, sd: number) =>
	xs.reduce((s, x) => s + Math.log(gaussian(x, mu, sd)), 0);

export const maximumLikelihood = (xs: number[]) => ({
	mean: mean(xs),
	sd: Math.sqrt(variance(xs))
});
