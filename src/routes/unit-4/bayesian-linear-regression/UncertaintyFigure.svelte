<script lang="ts">
	/** The predictive mean and a band of two standard deviations as points arrive. */
	import Figure from '#lib/viz/core/Figure.svelte';
	import Slider from '#lib/viz/core/Slider.svelte';
	import Chart from '#lib/viz/charts/Chart.svelte';
	import type { ChartContext } from '#lib/viz/charts/types';
	import Line from '#lib/viz/charts/Line.svelte';
	import Scatter from '#lib/viz/charts/Scatter.svelte';
	import { bayesianLinearRegression } from '#lib/engines/ml';
	import { mulberry32, normal } from '#lib/viz/core/random';

	const NOISE = 0.5;
	const rand = mulberry32(4);
	const g = normal(rand);
	const all = Array.from({ length: 30 }, () => {
		const x = -1 + rand() * 2.5;
		return { x, y: 0.5 + 0.9 * x + g() * NOISE };
	});

	let n = $state(2);
	let priorSd = $state(1);
	const X: [number, number] = [-3, 3];
	const Y: [number, number] = [-6, 6];
	const grid = Array.from({ length: 61 }, (_, i) => X[0] + i / 10);
	const points = $derived(all.slice(0, n));
	const model = $derived(
		bayesianLinearRegression(
			points.map((p) => [p.x]),
			points.map((p) => p.y),
			1 / priorSd ** 2,
			1 / NOISE ** 2
		)
	);
	const band = $derived(
		grid.map((x) => {
			const p = model.predict([x]);
			const sd = Math.sqrt(p.variance);
			return { x, mean: p.mean, low: p.mean - 2 * sd, high: p.mean + 2 * sd };
		})
	);
	const width = (x: number) => 4 * Math.sqrt(model.predict([x]).variance);
	const clip = (v: number) => Math.max(Y[0], Math.min(Y[1], v));
</script>

<Figure
	title="Prediction with uncertainty"
	summary="The line is the mean of the prediction. The band is the mean plus and minus 2 standard deviations. The noise has a standard deviation of 0.5."
>
	{#snippet visual()}
		<Chart
			label={`Bayesian linear regression with ${n} points. The band is ${width(0).toFixed(1)} wide at x = 0 and ${width(3).toFixed(1)} wide at x = 3.`}
			xDomain={X}
			yDomain={Y}
			xLabel="x"
			yLabel="y"
		>
			{#snippet children(ctx: ChartContext)}
				<polygon
					class="band"
					points={[
						...band.map((b) => `${ctx.x(b.x)},${ctx.y(clip(b.high))}`),
						...band.toReversed().map((b) => `${ctx.x(b.x)},${ctx.y(clip(b.low))}`)
					].join(' ')}
				/>
				<Line {ctx} points={band.map((b) => ({ x: b.x, y: clip(b.mean) }))} />
				<Scatter {ctx} points={points.map((p) => ({ ...p, series: 1 }))} />
			{/snippet}
		</Chart>
	{/snippet}
	{#snippet controls()}
		<Slider label="Number of points" bind:value={n} min={1} max={30} />
		<Slider
			label="Standard deviation of the prior"
			bind:value={priorSd}
			min={0.2}
			max={3}
			step={0.2}
		/>
	{/snippet}
	{#snippet results()}
		<p aria-live="polite">
			<strong>Width of the band:</strong>
			{width(0).toFixed(2)} at x = 0, and {width(3).toFixed(2)} at x = 3, far from the data. The noise
			alone gives {(4 * NOISE).toFixed(2)}.
		</p>
	{/snippet}
</Figure>

<style>
	.band {
		fill: var(--second-tint);
		stroke: var(--second-ink);
		stroke-width: 1;
		stroke-dasharray: 4 3;
	}
</style>
