<script lang="ts">
	/** Paths of batch, stochastic and mini-batch gradient descent for the same line fit. */
	import Figure from '#lib/viz/core/Figure.svelte';
	import Select from '#lib/viz/core/Select.svelte';
	import Slider from '#lib/viz/core/Slider.svelte';
	import Chart from '#lib/viz/charts/Chart.svelte';
	import type { ChartContext } from '#lib/viz/charts/types';
	import Contours from '#lib/viz/charts/Contours.svelte';
	import Scatter from '#lib/viz/charts/Scatter.svelte';
	import { gradientDescent, leastSquares, mse, predictLinear } from '#lib/engines/ml';
	import { mulberry32, normal } from '#lib/viz/core/random';

	const N = 40;
	const g = normal(mulberry32(8));
	const X = Array.from({ length: N }, () => [g()]);
	const y = X.map(([x]) => 2 + 1.5 * x + g() * 1.2);
	const best = leastSquares(X, y);
	const cost = (c: number, m: number) => mse(y, predictLinear([c, m], X));

	let variant = $state('batch');
	let epochs = $state(3);
	const names = { batch: 'Batch', sgd: 'Stochastic', 'mini-batch': 'Mini-batch' };
	const perEpoch = { batch: 1, sgd: N, 'mini-batch': N / 8 };
	type Variant = keyof typeof names;
	const run = $derived(
		gradientDescent(X, y, {
			variant: variant as Variant,
			rate: 0.08,
			epochs,
			batchSize: 8,
			rand: mulberry32(3),
			init: [-1.5, -1.5]
		})
	);
	const D: [number, number] = [-2.5, 5];
	const path = $derived(run.history.map((h) => ({ x: h.w[0], y: h.w[1] })));
	const last = $derived(run.history[run.history.length - 1]);
	// Square roots keep the rings evenly spaced
	const surface = (c: number, m: number) => Math.sqrt(cost(c, m));
</script>

<Figure
	title="Batch, stochastic and mini-batch"
	summary="40 examples, mini-batch size 8, learning rate 0.08. Each ring joins weights with the same cost. The triangle is the start and the diamond is the lowest cost."
>
	{#snippet visual()}
		<Chart
			label={`${names[variant as Variant]} gradient descent after ${epochs} epochs, cost ${last.loss.toFixed(2)}`}
			xDomain={D}
			yDomain={D}
			xLabel="Intercept c"
			yLabel="Slope m"
			height={420}
		>
			{#snippet children(ctx: ChartContext)}
				<Contours {ctx} f={surface} xDomain={D} yDomain={D} levels={9} />
				<path
					class="path"
					d={path.map((p, i) => `${i ? 'L' : 'M'}${ctx.x(p.x)},${ctx.y(p.y)}`).join('')}
				/>
				<Scatter
					{ctx}
					points={[
						{ ...path[0], series: 2, label: 'Start', selected: true },
						{ x: best[0], y: best[1], series: 3, label: 'Lowest cost', selected: true },
						{ ...path[path.length - 1], series: 1, label: 'Now' }
					]}
				/>
			{/snippet}
		</Chart>
	{/snippet}
	{#snippet controls()}
		<Select
			label="Type"
			bind:value={variant}
			options={Object.entries(names).map(([value, label]) => ({ value, label }))}
		/>
		<Slider label="Epochs" bind:value={epochs} min={1} max={30} />
	{/snippet}
	{#snippet results()}
		<p aria-live="polite">
			<strong>{names[variant as Variant]}:</strong>
			{perEpoch[variant as Variant]}
			{perEpoch[variant as Variant] === 1 ? 'update' : 'updates'} in each epoch, {epochs *
				perEpoch[variant as Variant]} in total. The cost is {last.loss.toFixed(2)}. The lowest
			possible cost is {cost(best[0], best[1]).toFixed(2)}.
		</p>
	{/snippet}
</Figure>

<style>
	.path {
		fill: none;
		stroke: var(--ink);
		stroke-width: 1.8;
		stroke-linejoin: round;
	}
</style>
