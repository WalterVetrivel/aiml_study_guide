/**
 * Linear regression: least squares, ridge, lasso, gradient descent and
 * Bayesian linear regression. Inputs X are rows of features; a bias term is
 * added automatically, so weights[0] is the intercept w0.
 */
import {
	addMat,
	dot,
	identity,
	inverse,
	matmul,
	matvec,
	mean,
	scaleMat,
	sq,
	transpose,
	type Mat,
	type Vec
} from './linalg';

export const withBias = (X: Mat): Mat => X.map((r) => [1, ...r]);

/** Polynomial features of a single input: [x, x², ..., x^d] */
export const polyFeatures = (xs: number[], degree: number): Mat =>
	xs.map((x) => Array.from({ length: degree }, (_, k) => x ** (k + 1)));

export const predictLinear = (w: Vec, X: Mat): Vec => withBias(X).map((r) => dot(r, w));

export function mse(y: Vec, yhat: Vec) {
	return y.reduce((s, v, i) => s + sq(v - yhat[i]), 0) / y.length;
}

/** Ordinary least squares by the normal equations: w = (XᵀX)⁻¹ Xᵀy */
export function leastSquares(X: Mat, y: Vec): Vec {
	const A = withBias(X);
	const At = transpose(A);
	return matvec(inverse(matmul(At, A)), matvec(At, y));
}

/** Ridge (L2) regression: w = (XᵀX + λI)⁻¹ Xᵀy; the intercept is not penalised */
export function ridge(X: Mat, y: Vec, lambda: number): Vec {
	const A = withBias(X);
	const At = transpose(A);
	const I = identity(A[0].length);
	I[0][0] = 0;
	return matvec(inverse(addMat(matmul(At, A), scaleMat(I, lambda))), matvec(At, y));
}

/**
 * Lasso (L1) regression by coordinate descent on (1/2n)·Σ(y − Xw)² + λ·Σ|wj|.
 * Features should be on similar scales. Weights shrink to exactly 0 as λ grows.
 */
export function lasso(X: Mat, y: Vec, lambda: number, iterations = 500): Vec {
	const n = X.length;
	const d = X[0].length;
	const w = new Array<number>(d + 1).fill(0);
	const soft = (z: number, g: number) => Math.sign(z) * Math.max(Math.abs(z) - g, 0);
	for (let it = 0; it < iterations; it++) {
		w[0] = mean(y.map((v, i) => v - dot(X[i], w.slice(1))));
		for (let j = 0; j < d; j++) {
			let rho = 0;
			let z = 0;
			for (let i = 0; i < n; i++) {
				const pred = w[0] + dot(X[i], w.slice(1)) - w[j + 1] * X[i][j];
				rho += X[i][j] * (y[i] - pred);
				z += X[i][j] ** 2;
			}
			w[j + 1] = soft(rho / n, lambda) / (z / n);
		}
	}
	return w;
}

export interface GdOptions {
	rate: number;
	epochs: number;
	/** 'batch' uses all examples per update, 'sgd' one, 'mini-batch' a few */
	variant: 'batch' | 'sgd' | 'mini-batch';
	batchSize?: number;
	/** Momentum coefficient (0 for plain gradient descent) */
	momentum?: number;
	rand?: () => number;
	init?: Vec;
}

/** Gradient descent on mean squared error; records weights and loss after every update */
export function gradientDescent(
	X: Mat,
	y: Vec,
	o: GdOptions
): { w: Vec; history: { w: Vec; loss: number }[] } {
	const A = withBias(X);
	const n = A.length;
	let w = o.init ? o.init.slice() : new Array<number>(A[0].length).fill(0);
	let v = new Array<number>(w.length).fill(0);
	const loss = () =>
		mse(
			y,
			A.map((r) => dot(r, w))
		);
	const history = [{ w: w.slice(), loss: loss() }];
	const rand = o.rand ?? Math.random;
	const size = o.variant === 'batch' ? n : o.variant === 'sgd' ? 1 : Math.min(o.batchSize ?? 4, n);
	for (let e = 0; e < o.epochs; e++) {
		const idx = Array.from({ length: n }, (_, i) => i);
		if (o.variant !== 'batch')
			for (let i = n - 1; i > 0; i--) {
				const j = Math.floor(rand() * (i + 1));
				[idx[i], idx[j]] = [idx[j], idx[i]];
			}
		for (let b = 0; b < n; b += size) {
			const batch = idx.slice(b, b + size);
			const grad = new Array<number>(w.length).fill(0);
			for (const i of batch) {
				const err = dot(A[i], w) - y[i];
				for (let j = 0; j < w.length; j++) grad[j] += (2 / batch.length) * err * A[i][j];
			}
			v = v.map((vj, j) => (o.momentum ?? 0) * vj - o.rate * grad[j]);
			w = w.map((wj, j) => wj + v[j]);
			history.push({ w: w.slice(), loss: loss() });
		}
	}
	return { w, history };
}

/**
 * Bayesian linear regression with prior w ~ N(0, α⁻¹I) and noise precision β.
 * Posterior: S = (αI + βΦᵀΦ)⁻¹, m = βSΦᵀy. The predictive variance at x is 1/β + φᵀSφ.
 */
export function bayesianLinearRegression(Phi: Mat, y: Vec, alpha: number, beta: number) {
	const A = withBias(Phi);
	const At = transpose(A);
	const S = inverse(addMat(scaleMat(identity(A[0].length), alpha), scaleMat(matmul(At, A), beta)));
	const m = matvec(S, matvec(At, y)).map((x) => x * beta);
	const predict = (phi: Vec) => {
		const f = [1, ...phi];
		return { mean: dot(f, m), variance: 1 / beta + dot(f, matvec(S, f)) };
	};
	return { mean: m, cov: S, predict };
}
