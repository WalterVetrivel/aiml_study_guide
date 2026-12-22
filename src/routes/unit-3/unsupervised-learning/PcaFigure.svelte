<script lang="ts">
	/** Turn a line through the data and see how much variance the projection keeps. */
	import Figure from '#lib/viz/core/Figure.svelte';
	import Slider from '#lib/viz/core/Slider.svelte';
	import Chart from '#lib/viz/charts/Chart.svelte';
	import type { ChartContext } from '#lib/viz/charts/types';
	import Scatter from '#lib/viz/charts/Scatter.svelte';
	import { mulberry32, normal } from '#lib/viz/core/random';
	import { pca } from '#lib/engines/ml';

	const g = normal(mulberry32(21));
	const raw = Array.from({ length: 24 }, () => {
		const a = g() * 1.9;
		const b = g() * 0.55;
		return [a * Math.cos(0.6) - b * Math.sin(0.6), a * Math.sin(0.6) + b * Math.cos(0.6)];
	});
	const fit = pca(raw);
	const data = raw.map((p) => [p[0] - fit.mean[0], p[1] - fit.mean[1]]);
	const total = fit.variances[0] + fit.variances[1];
	const best = Math.round((Math.atan2(fit.components[0][1], fit.components[0][0]) * 180) / Math.PI);

	let angle = $state(100);
	const u = $derived([Math.cos((angle * Math.PI) / 180), Math.sin((angle * Math.PI) / 180)]);
	const projected = $derived(
		data.map((p) => {
			const t = p[0] * u[0] + p[1] * u[1];
			return { t, x: t * u[0], y: t * u[1] };
		})
	);
	const kept = $derived(projected.reduce((s, p) => s + p.t * p.t, 0) / (data.length - 1) / total);
	const D: [number, number] = [-5, 5];
</script>

<Figure
	title="Finding the first principal component"
	summary="Circles are the data. Squares are the same points after projection onto the line. The best line keeps the squares as spread out as possible."
>
	{#snippet visual()}
		<Chart
			label={`Data projected onto a line at ${angle} degrees, which keeps ${(kept * 100).toFixed(0)}% of the variance`}
			xDomain={D}
			yDomain={D}
			xLabel="Feature 1"
			yLabel="Feature 2"
			width={480}
			height={472}
		>
			{#snippet children(ctx: ChartContext)}
				<line
					class="axis"
					x1={ctx.x(-4.8 * u[0])}
					y1={ctx.y(-4.8 * u[1])}
					x2={ctx.x(4.8 * u[0])}
					y2={ctx.y(4.8 * u[1])}
				/>
				{#each data as p, i (i)}
					<line
						class="drop"
						x1={ctx.x(p[0])}
						y1={ctx.y(p[1])}
						x2={ctx.x(projected[i].x)}
						y2={ctx.y(projected[i].y)}
					/>
				{/each}
				<Scatter {ctx} points={data.map((p) => ({ x: p[0], y: p[1] }))} />
				<Scatter {ctx} points={projected.map((p) => ({ x: p.x, y: p.y, series: 1 }))} size={50} />
			{/snippet}
		</Chart>
	{/snippet}
	{#snippet controls()}
		<Slider
			label="Direction of the line"
			bind:value={angle}
			min={0}
			max={180}
			format={(v) => `${v}°`}
		/>
		<button type="button" class="btn" onclick={() => (angle = best)}>
			Show the best direction
		</button>
	{/snippet}
	{#snippet results()}
		<p aria-live="polite">
			<strong>Variance kept:</strong>
			{(kept * 100).toFixed(0)}%.
			{Math.abs(angle - best) <= 2
				? 'This is the first principal component.'
				: 'Another direction keeps more.'}
		</p>
	{/snippet}
</Figure>

<style>
	.axis {
		stroke: var(--ink);
		stroke-width: 2;
	}

	.drop {
		stroke: var(--ink-muted);
		stroke-width: 1;
		stroke-dasharray: 3 3;
	}
</style>
