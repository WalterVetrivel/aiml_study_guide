<script lang="ts">
	/** Fit a line by hand and compare its SSE with the least squares line. */
	import Figure from '#lib/viz/core/Figure.svelte';
	import Slider from '#lib/viz/core/Slider.svelte';
	import Chart from '#lib/viz/charts/Chart.svelte';
	import type { ChartContext } from '#lib/viz/charts/types';
	import Line from '#lib/viz/charts/Line.svelte';
	import Scatter from '#lib/viz/charts/Scatter.svelte';
	import { salaries, sse } from './salaries';

	let slope = $state(0.2);
	let intercept = $state(2);
	const predict = (x: number) => intercept + slope * x;
	const total = $derived(sse(intercept, slope));
	const minus = (v: number, d: number) => v.toFixed(d).replace('-', '−');
</script>

<Figure
	title="Find the best line"
	summary="Dashed lines are the residuals. The best line has the smallest sum of squared errors, 2.4."
>
	{#snippet visual()}
		<Chart
			label={`Salary against experience with the line ${intercept} plus ${slope} x. The sum of squared errors is ${total.toFixed(2)}.`}
			xDomain={[0, 6]}
			yDomain={[0, 7]}
			xLabel="Experience x (years)"
			yLabel="Salary y (lakh)"
		>
			{#snippet children(ctx: ChartContext)}
				{#each salaries as p (p.x)}
					<line
						class="residual"
						x1={ctx.x(p.x)}
						x2={ctx.x(p.x)}
						y1={ctx.y(p.y)}
						y2={ctx.y(predict(p.x))}
					/>
				{/each}
				<Line {ctx} points={[0, 6].map((x) => ({ x, y: predict(x) }))} />
				<Scatter {ctx} points={salaries.map((p) => ({ ...p, series: 1 }))} size={110} />
			{/snippet}
		</Chart>
	{/snippet}
	{#snippet controls()}
		<Slider label="Slope w₁" bind:value={slope} min={-0.2} max={1} step={0.1} />
		<Slider label="Intercept w₀" bind:value={intercept} min={1} max={4} step={0.1} />
		<button
			type="button"
			class="btn"
			onclick={() => {
				slope = 0.6;
				intercept = 2.2;
			}}
		>
			Show the best line
		</button>
	{/snippet}
	{#snippet results()}
		<p aria-live="polite">
			<strong>SSE:</strong>
			{total.toFixed(2)}.
			{total < 2.401 ? 'This is the least squares line.' : 'A smaller value is possible.'}
		</p>
	{/snippet}
	{#snippet table()}
		<table>
			<thead>
				<tr><th>x</th><th>y</th><th>Predicted</th><th>Residual</th><th>Squared</th></tr>
			</thead>
			<tbody>
				{#each salaries as p (p.x)}
					{@const r = p.y - predict(p.x)}
					<tr>
						<td>{p.x}</td><td>{p.y}</td><td>{predict(p.x).toFixed(1)}</td><td>{minus(r, 1)}</td>
						<td>{(r * r).toFixed(2)}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	{/snippet}
</Figure>

<style>
	.residual {
		stroke: var(--incorrect);
		stroke-width: 2;
		stroke-dasharray: 5 4;
	}
</style>
