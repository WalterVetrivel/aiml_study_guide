/** Polynomials fitted to half of the sine-curve data and tested on the other half */
import { leastSquares, mse, polyFeatures, predictLinear } from '#lib/engines/ml';
import { sineCurve } from '#lib/data/datasets';

// Inputs from −1 to 1 keep high powers stable
const scale = (x: number) => 2 * x - 1;
const all = sineCurve.x.map((x, i) => ({ x, y: sineCurve.y[i] }));
export const train = all.filter((_, i) => i % 2 === 0);
export const test = all.filter((_, i) => i % 2 === 1);

export function fitPolynomial(degree: number) {
	const w = leastSquares(
		polyFeatures(
			train.map((p) => scale(p.x)),
			degree
		),
		train.map((p) => p.y)
	);
	const predict = (xs: number[]) => predictLinear(w, polyFeatures(xs.map(scale), degree));
	const error = (set: { x: number; y: number }[]) =>
		mse(
			set.map((p) => p.y),
			predict(set.map((p) => p.x))
		);
	return { predict, trainError: error(train), testError: error(test) };
}
