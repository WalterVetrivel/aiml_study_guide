import { kMeans } from '#lib/engines/ml';
import { mulberry32 } from '#lib/viz/core/random';

export const WIDTH = 28;
export const HEIGHT = 18;

type Rgb = [number, number, number];
const mix = (a: Rgb, b: Rgb, t: number): Rgb =>
	a.map((v, i) => v + (b[i] - v) * t) as unknown as Rgb;

/** A small picture of the sea: sky, sun, water and sand */
export function seascape(): Rgb[] {
	const rand = mulberry32(7);
	return Array.from({ length: WIDTH * HEIGHT }, (_, i) => {
		const x = i % WIDTH;
		const y = Math.floor(i / WIDTH);
		let c: Rgb;
		if ((x - 21) ** 2 + (y - 3.5) ** 2 < 5) c = [250, 214, 90];
		else if (y < 8) c = mix([95, 165, 225], [200, 228, 245], y / 7);
		else if (y < 14 + Math.sin(x / 3)) c = mix([20, 70, 130], [70, 170, 190], (y - 8) / 6);
		else c = mix([232, 212, 160], [205, 175, 120], (y - 13) / 5);
		const noise = (rand() - 0.5) * 16;
		return c.map((v) => Math.min(255, Math.max(0, Math.round(v + noise)))) as unknown as Rgb;
	});
}

export function quantise(pixels: Rgb[], k: number) {
	// Keep the best of several starts, as the page advises
	const runs = [1, 2, 3, 4].map((seed) => kMeans(pixels, k, mulberry32(seed), 25));
	const best = runs.reduce((a, b) => (b.steps.at(-1)!.sse < a.steps.at(-1)!.sse ? b : a));
	return {
		palette: best.centroids.map((c) => c.map(Math.round)),
		index: best.assignments,
		error: best.steps.at(-1)!.sse / pixels.length
	};
}
