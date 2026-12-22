<script lang="ts">
	/** Fit a Gaussian to four numbers by hand and watch the log likelihood. */
	import Figure from '#lib/viz/core/Figure.svelte';
	import Slider from '#lib/viz/core/Slider.svelte';
	import Chart from '#lib/viz/charts/Chart.svelte';
	import type { ChartContext } from '#lib/viz/charts/types';
	import Line from '#lib/viz/charts/Line.svelte';
	import { gaussian, logLikelihood, maximumLikelihood } from './likelihood';

	const data = [2, 4, 4, 6];
	const best = maximumLikelihood(data);
	const bestLog = logLikelihood(data, best.mean, best.sd);

	let mu = $state(2.5);
	let sd = $state(1);
	const now = $derived(logLikelihood(data, mu, sd));
	const curve = $derived(
		Array.from({ length: 101 }, (_, i) => ({ x: i / 10, y: gaussian(i / 10, mu, sd) }))
	);
	// Repeated values are stacked so that both can be seen
	const dots = data.map((x, i) => ({ x, up: data.slice(0, i).filter((v) => v === x).length }));
</script>

<Figure
	title="Maximum likelihood for a Gaussian"
	summary="The dots are the data: 2, 4, 4 and 6. Move the curve so that the data has a high probability under it."
>
	{#snippet visual()}
		<Chart
			label={`Gaussian with mean ${mu} and standard deviation ${sd}. Log likelihood ${now.toFixed(2)}.`}
			xDomain={[0, 10]}
			yDomain={[0, 0.65]}
			xLabel="x"
			yLabel="p(x)"
		>
			{#snippet children(ctx: ChartContext)}
				{#each data as x, i (i)}
					<line
						class="height"
						x1={ctx.x(x)}
						x2={ctx.x(x)}
						y1={ctx.y(0)}
						y2={ctx.y(Math.min(0.65, gaussian(x, mu, sd)))}
					/>
				{/each}
				<Line {ctx} points={curve} />
				{#each dots as d, i (i)}
					<circle class="dot" cx={ctx.x(d.x)} cy={ctx.y(0) - 8 - d.up * 16} r="7" />
				{/each}
			{/snippet}
		</Chart>
	{/snippet}
	{#snippet controls()}
		<Slider label="Mean μ" bind:value={mu} min={0} max={8} step={0.1} />
		<Slider label="Standard deviation σ" bind:value={sd} min={0.7} max={4} step={0.1} />
		<button
			type="button"
			class="btn"
			onclick={() => {
				mu = best.mean;
				sd = Number(best.sd.toFixed(1));
			}}
		>
			Show the best values
		</button>
	{/snippet}
	{#snippet results()}
		<p aria-live="polite">
			<strong>Log likelihood:</strong>
			{now.toFixed(2).replace('-', '−')}. The largest possible value is {bestLog
				.toFixed(2)
				.replace('-', '−')}.
		</p>
	{/snippet}
</Figure>

<style>
	.height {
		stroke: var(--ink-muted);
		stroke-width: 1.5;
		stroke-dasharray: 4 3;
	}

	.dot {
		fill: var(--green-strong);
		stroke: var(--surface);
		stroke-width: 1.5;
	}
</style>
