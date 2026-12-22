/** The one-weight example of the page: J(w) = (w - 3)² */
export const cost = (w: number) => (w - 3) ** 2;
export const slope = (w: number) => 2 * (w - 3);

/** The weight at the start and after each step */
export function descend(start: number, rate: number, steps: number): number[] {
	const out = [start];
	for (let i = 0; i < steps; i++) out.push(out[i] - rate * slope(out[i]));
	return out;
}
