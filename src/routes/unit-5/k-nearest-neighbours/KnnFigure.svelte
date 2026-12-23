<script lang="ts">
	/** Move a new point and change K to see which neighbours vote. */
	import Figure from '#lib/viz/core/Figure.svelte';
	import Slider from '#lib/viz/core/Slider.svelte';
	import Chart from '#lib/viz/charts/Chart.svelte';
	import type { ChartContext } from '#lib/viz/charts/types';
	import DecisionRegions from '#lib/viz/charts/DecisionRegions.svelte';
	import Scatter from '#lib/viz/charts/Scatter.svelte';
	import Legend from '#lib/viz/charts/Legend.svelte';
	import { knn } from '#lib/engines/ml';
	import { start, training } from './neighbours';

	const X = training.map((p) => [p.x, p.y]);
	const y = training.map((p) => p.label);
	const D: [number, number] = [0, 10];
	const names = ['A', 'B'];

	let k = $state(3);
	let px = $state(start.x);
	let py = $state(start.y);
	const result = $derived(knn(X, y, [px, py], k));
	const near = $derived(new Set(result.neighbours.map((n) => n.i)));
	const votes = (c: number) => result.neighbours.filter((n) => n.label === c).length;
</script>

<Figure
	title="K nearest neighbours"
	summary="The star is the new point. Lines join it to its K neighbours. The shaded areas show the answer for every place. You can also click on the chart to move the star."
>
	{#snippet visual()}
		<Chart
			label={`New point at ${px}, ${py} with K = ${k}. ${votes(0)} neighbours of class A and ${votes(1)} of class B.`}
			xDomain={D}
			yDomain={D}
			xLabel="Feature 1"
			yLabel="Feature 2"
			height={420}
			onclick={(p: { x: number; y: number }) => {
				px = Number(p.x.toFixed(1));
				py = Number(p.y.toFixed(1));
			}}
		>
			{#snippet children(ctx: ChartContext)}
				<DecisionRegions
					{ctx}
					predict={(a: number, b: number) => knn(X, y, [a, b], k).label}
					xDomain={D}
					yDomain={D}
				/>
				{#each result.neighbours as n (n.i)}
					<line
						class="link"
						x1={ctx.x(px)}
						y1={ctx.y(py)}
						x2={ctx.x(X[n.i][0])}
						y2={ctx.y(X[n.i][1])}
					/>
				{/each}
				<Scatter
					{ctx}
					points={training.map((p, i) => ({
						x: p.x,
						y: p.y,
						series: p.label,
						selected: near.has(i)
					}))}
				/>
				<path
					class="star"
					transform={`translate(${ctx.x(px)} ${ctx.y(py)})`}
					d="M0-12 3.5-4 12-3.5 5.5 2 7.5 10.5 0 6-7.5 10.5-5.5 2-12-3.5-3.5-4Z"
				/>
			{/snippet}
		</Chart>
		<Legend series={[{ label: 'Class A' }, { label: 'Class B' }]} />
	{/snippet}
	{#snippet controls()}
		<Slider label="Number of neighbours K" bind:value={k} min={1} max={15} step={2} />
		<Slider label="New point, feature 1" bind:value={px} min={0} max={10} step={0.1} />
		<Slider label="New point, feature 2" bind:value={py} min={0} max={10} step={0.1} />
	{/snippet}
	{#snippet results()}
		<p aria-live="polite">
			<strong>Votes:</strong> A {votes(0)}, B {votes(1)}. <strong>Answer:</strong> Class {names[
				result.label
			]}.
		</p>
	{/snippet}
</Figure>

<style>
	.link {
		stroke: var(--ink);
		stroke-width: 1.5;
	}

	.star {
		fill: var(--first-strong);
		stroke: var(--surface);
		stroke-width: 1.5;
	}
</style>
