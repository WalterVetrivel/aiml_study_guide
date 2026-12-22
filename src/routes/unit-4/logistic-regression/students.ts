/** Ten students for the sigmoid figure, and the best logistic model for them */
import { sigmoid } from '#lib/engines/ml';

export const students = [
	{ hours: 1, pass: 0 },
	{ hours: 1.5, pass: 0 },
	{ hours: 2.5, pass: 0 },
	{ hours: 3, pass: 0 },
	{ hours: 3.5, pass: 1 },
	{ hours: 4.2, pass: 0 },
	{ hours: 4.8, pass: 1 },
	{ hours: 5.5, pass: 1 },
	{ hours: 6.5, pass: 1 },
	{ hours: 7.2, pass: 1 }
];

export function crossEntropy(w: number, b: number): number {
	return students.reduce((sum, s) => {
		const z = w * s.hours + b;
		// log(1 + e^-z), written so that a large |z| does not overflow
		const m = s.pass ? -z : z;
		return sum + Math.max(m, 0) + Math.log1p(Math.exp(-Math.abs(m)));
	}, 0);
}

/** Newton's method, which needs only a few steps for two weights */
export function bestFit(): { w: number; b: number; loss: number } {
	let w = 0;
	let b = 0;
	for (let step = 0; step < 25; step++) {
		let [gw, gb, hww, hwb, hbb] = [0, 0, 0, 0, 0];
		for (const s of students) {
			const p = sigmoid(w * s.hours + b);
			const v = p * (1 - p);
			gw += (p - s.pass) * s.hours;
			gb += p - s.pass;
			hww += v * s.hours ** 2;
			hwb += v * s.hours;
			hbb += v;
		}
		const det = hww * hbb - hwb ** 2;
		w -= (hbb * gw - hwb * gb) / det;
		b -= (hww * gb - hwb * gw) / det;
	}
	return { w, b, loss: crossEntropy(w, b) };
}
