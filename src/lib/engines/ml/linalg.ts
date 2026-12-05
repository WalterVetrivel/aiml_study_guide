/** Small dense linear algebra for the ML modules. Matrices are arrays of rows. */
export type Vec = number[];
export type Mat = number[][];

export const dot = (a: Vec, b: Vec) => a.reduce((s, x, i) => s + x * b[i], 0);
export const transpose = (A: Mat): Mat => (A.length ? A[0].map((_, j) => A.map((r) => r[j])) : []);
export const matmul = (A: Mat, B: Mat): Mat => {
	const Bt = transpose(B);
	return A.map((r) => Bt.map((c) => dot(r, c)));
};
export const matvec = (A: Mat, v: Vec): Vec => A.map((r) => dot(r, v));
export const identity = (n: number): Mat =>
	Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
export const addMat = (A: Mat, B: Mat, s = 1): Mat =>
	A.map((r, i) => r.map((x, j) => x + s * B[i][j]));
export const scaleMat = (A: Mat, s: number): Mat => A.map((r) => r.map((x) => x * s));
export const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
export const variance = (xs: number[]) => {
	const m = mean(xs);
	return xs.reduce((s, x) => s + (x - m) ** 2, 0) / xs.length;
};
export const sq = (x: number) => x * x;
export const sigmoid = (z: number) => 1 / (1 + Math.exp(-z));
export const euclidean = (a: Vec, b: Vec) =>
	Math.sqrt(a.reduce((s, x, i) => s + (x - b[i]) ** 2, 0));
export const manhattanDist = (a: Vec, b: Vec) => a.reduce((s, x, i) => s + Math.abs(x - b[i]), 0);

/** Inverse by Gauss-Jordan elimination with partial pivoting */
export function inverse(A: Mat): Mat {
	const n = A.length;
	const M = A.map((r, i) => [...r, ...identity(n)[i]]);
	for (let c = 0; c < n; c++) {
		let p = c;
		for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
		if (Math.abs(M[p][c]) < 1e-12) throw new Error('Matrix is singular');
		[M[c], M[p]] = [M[p], M[c]];
		const piv = M[c][c];
		M[c] = M[c].map((x) => x / piv);
		for (let r = 0; r < n; r++) {
			if (r === c) continue;
			const f = M[r][c];
			M[r] = M[r].map((x, j) => x - f * M[c][j]);
		}
	}
	return M.map((r) => r.slice(n));
}

export const solve = (A: Mat, b: Vec): Vec => matvec(inverse(A), b);

/** Eigenvalues and eigenvectors of a symmetric matrix by the Jacobi method, largest first */
export function symmetricEigen(A: Mat, iterations = 100): { values: number[]; vectors: Mat } {
	const n = A.length;
	const a = A.map((r) => r.slice());
	let V = identity(n);
	for (let it = 0; it < iterations; it++) {
		let p = 0;
		let q = 1;
		let max = 0;
		for (let i = 0; i < n; i++)
			for (let j = i + 1; j < n; j++)
				if (Math.abs(a[i][j]) > max) {
					max = Math.abs(a[i][j]);
					p = i;
					q = j;
				}
		if (max < 1e-12) break;
		const theta = (a[q][q] - a[p][p]) / (2 * a[p][q]);
		const t = Math.sign(theta || 1) / (Math.abs(theta) + Math.sqrt(theta * theta + 1));
		const c = 1 / Math.sqrt(t * t + 1);
		const s = t * c;
		const J = identity(n);
		J[p][p] = c;
		J[q][q] = c;
		J[p][q] = s;
		J[q][p] = -s;
		const next = matmul(matmul(transpose(J), a), J);
		for (let i = 0; i < n; i++) a[i] = next[i];
		V = matmul(V, J);
	}
	const order = a.map((r, i) => ({ v: r[i], i })).sort((x, y) => y.v - x.v);
	return { values: order.map((o) => o.v), vectors: order.map((o) => V.map((r) => r[o.i])) };
}
