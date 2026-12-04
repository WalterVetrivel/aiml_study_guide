/** Splits values into equal-width bins between min and max. */
export function makeBins(values: number[], min: number, max: number, count: number) {
	const width = (max - min) / count;
	const bins = Array.from({ length: count }, (_, i) => ({
		x0: min + i * width,
		x1: min + (i + 1) * width,
		count: 0
	}));
	for (const v of values) {
		if (v < min || v > max) continue;
		const i = Math.min(count - 1, Math.floor((v - min) / width));
		bins[i].count += 1;
	}
	return bins;
}
