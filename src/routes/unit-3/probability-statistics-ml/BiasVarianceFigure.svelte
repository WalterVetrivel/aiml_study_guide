<script lang="ts">
	/** Polynomials of one degree fitted to several samples of the same curve. */
	import Figure from '#lib/viz/core/Figure.svelte';
	import Slider from '#lib/viz/core/Slider.svelte';
	import Chart from '#lib/viz/charts/Chart.svelte';
	import type { ChartContext } from '#lib/viz/charts/types';
	import Line from '#lib/viz/charts/Line.svelte';
	import Legend from '#lib/viz/charts/Legend.svelte';
	import { leastSquares, mean, polyFeatures, predictLinear } from '#lib/engines/ml';
	import { mulberry32, normal } from '#lib/viz/core/random';

	const truth = (x: number) => Math.sin(Math.PI * x);
	const g = normal(mulberry32(12));
	const xs = Array.from({ length: 12 }, (_, i) => -1 + (2 * i) / 11);
	const samples = Array.from({ length: 8 }, () => xs.map((x) => truth(x) + g() * 0.3));
	const grid = Array.from({ length: 61 }, (_, i) => -1 + i / 30);

	let degree = $state(1);
	const fits = $derived(
		samples.map((ys) =>
			predictLinear(leastSquares(polyFeatures(xs, degree), ys), polyFeatures(grid, degree))
		)
	);
	const average = $derived(grid.map((_, i) => mean(fits.map((f) => f[i]))));
	const bias2 = $derived(mean(grid.map((x, i) => (average[i] - truth(x)) ** 2)));
	const spread = $derived(
		mean(grid.map((_, i) => mean(fits.map((f) => (f[i] - average[i]) ** 2))))
	);
	const D: [number, number] = [-2, 2];
	const clip = (y: number) => Math.max(D[0], Math.min(D[1], y));
	const verdict = $derived(
		degree < 3
			? 'High bias: the curves agree, but they miss the true shape.'
			: degree < 6
				? 'A good balance: the curves are close to the truth and to each other.'
				: 'High variance: each sample gives a different curve.'
	);
</script>

<Figure
	title="Bias and variance"
	summary="Thin lines: the model fitted to 8 different samples. Solid thick line: the average of the 8 models. Dashed line: the true curve."
>
	{#snippet visual()}
		<Chart
			label={`Eight polynomial fits of degree ${degree}. Squared bias ${bias2.toFixed(3)}, variance ${spread.toFixed(3)}.`}
			xDomain={[-1, 1]}
			yDomain={D}
			xLabel="x"
			yLabel="y"
		>
			{#snippet children(ctx: ChartContext)}
				{#each fits as f, i (i)}
					<polyline
						class="fit"
						points={grid.map((x, j) => `${ctx.x(x)},${ctx.y(clip(f[j]))}`).join(' ')}
					/>
				{/each}
				<Line {ctx} points={grid.map((x, j) => ({ x, y: clip(average[j]) }))} />
				<Line {ctx} points={grid.map((x) => ({ x, y: truth(x) }))} series={1} />
			{/snippet}
		</Chart>
		<Legend
			series={[
				{ label: 'Average model', kind: 'line' },
				{ label: 'True curve', kind: 'line' }
			]}
		/>
	{/snippet}
	{#snippet controls()}
		<Slider label="Degree of the polynomial" bind:value={degree} min={1} max={9} />
	{/snippet}
	{#snippet results()}
		<p aria-live="polite">
			<strong>Bias²:</strong>
			{bias2.toFixed(3)}. <strong>Variance:</strong>
			{spread.toFixed(3)}. {verdict}
		</p>
	{/snippet}
</Figure>

<style>
	.fit {
		fill: none;
		stroke: var(--ink-muted);
		stroke-width: 1;
	}
</style>
