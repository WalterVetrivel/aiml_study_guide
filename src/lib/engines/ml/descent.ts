/** Cost functions with one weight, J(w) = (w - min)² + base, for the gradient descent examples */
export const cost = (w: number, min = 3, base = 0) => (w - min) ** 2 + base;
export const slope = (w: number, min = 3) => 2 * (w - min);

/** The weight at the start and after each step */
export function descend(start: number, rate: number, steps: number, min = 3): number[] {
	const out = [start];
	for (let i = 0; i < steps; i++) out.push(out[i] - rate * slope(out[i], min));
	return out;
}

/** Points on the graph of a function, for drawing it as a line */
export function sample(
	f: (x: number) => number,
	from: number,
	to: number,
	count = 60
): [x: number, y: number][] {
	return Array.from({ length: count + 1 }, (_, i) => {
		const x = from + ((to - from) * i) / count;
		return [x, f(x)];
	});
}

/** The points and the curve that show the steps of a gradient descent example */
export function descentPlot(rate: number, steps: number, min = 3, base = 0) {
	const round = (v: number) => Number(v.toFixed(3));
	return {
		points: descend(0, rate, steps, min).map((w, i) => ({
			x: round(w),
			y: round(cost(w, min, base)),
			label: i === 0 ? 'Start' : `Step ${i}`
		})),
		lines: [{ points: sample((w) => cost(w, min, base), -0.3, 2 * min) }]
	};
}
