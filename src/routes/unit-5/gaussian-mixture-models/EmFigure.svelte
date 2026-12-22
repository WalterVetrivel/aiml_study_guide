<script lang="ts">
	/** EM for two Gaussians on one feature, round by round. */
	import Figure from '#lib/viz/core/Figure.svelte';
	import StepControls from '#lib/viz/core/StepControls.svelte';
	import Slider from '#lib/viz/core/Slider.svelte';
	import { Stepper, type Step } from '#lib/viz/core/stepper.svelte';
	import Chart from '#lib/viz/charts/Chart.svelte';
	import type { ChartContext } from '#lib/viz/charts/types';
	import Histogram from '#lib/viz/charts/Histogram.svelte';
	import { makeBins } from '#lib/viz/charts/bins';
	import { density, fruit, responsibility, rounds } from './fruit';

	const D: [number, number] = [40, 210];
	const BIN = 10;
	const bins = makeBins(fruit, D[0], D[1], (D[1] - D[0]) / BIN);
	const scale = fruit.length * BIN;
	const grid = Array.from({ length: 86 }, (_, i) => D[0] + i * 2);

	type View = Step & { round: number };
	const ll = (v: number) => v.toFixed(1).replace('-', '−');
	const stepper = new Stepper<View>(
		rounds.map((r, i) => ({
			round: i,
			caption:
				i === 0
					? `Start with a poor guess: the means are 100 g and 130 g. Log likelihood ${ll(r.logLikelihood)}.`
					: `Round ${i}: one E-step and one M-step. The means are ${r.components[0].mean[0].toFixed(0)} g and ${r.components[1].mean[0].toFixed(0)} g. Log likelihood ${ll(r.logLikelihood)}.`
		}))
	);
	const now = $derived(rounds[stepper.current.round]);
	let weight = $state(120);
	const part = (k: number, x: number) => {
		const c = now.components[k];
		return c.weight * density(x, c.mean[0], c.variance[0]) * scale;
	};
	const path = (ctx: ChartContext, f: (x: number) => number) =>
		'M' + grid.map((x) => `${ctx.x(x).toFixed(1)},${ctx.y(f(x)).toFixed(1)}`).join('L');
	const percent = (k: number) => `${(responsibility(now, weight, k) * 100).toFixed(0)}%`;
</script>

<Figure
	title="EM on the weights of fruit"
	summary="Bars count 150 fruits by weight. The dashed curves are the two components, and the solid curve is their sum. The data is made up for this page."
	onkeydown={stepper.onkeydown}
>
	{#snippet visual()}
		<Chart
			label={`Histogram of weights with two Gaussians. ${stepper.current.caption}`}
			xDomain={D}
			yDomain={[0, 32]}
			xLabel="Weight (g)"
			yLabel="Number of fruits"
		>
			{#snippet children(ctx: ChartContext)}
				<g class="bars"><Histogram {ctx} {bins} /></g>
				<path class="part one" d={path(ctx, (x) => part(0, x))} />
				<path class="part two" d={path(ctx, (x) => part(1, x))} />
				<path class="sum" d={path(ctx, (x) => part(0, x) + part(1, x))} />
				<line class="fruit" x1={ctx.x(weight)} x2={ctx.x(weight)} y1={ctx.y(0)} y2={ctx.y(32)} />
			{/snippet}
		</Chart>
	{/snippet}
	{#snippet controls()}
		<StepControls {stepper} />
		<Slider label="Weight of one fruit (g)" bind:value={weight} min={50} max={200} step={5} />
	{/snippet}
	{#snippet results()}
		<table>
			<thead>
				<tr>
					<th scope="col">Component</th>
					<th scope="col">Mean</th>
					<th scope="col">Standard deviation</th>
					<th scope="col">Share</th>
				</tr>
			</thead>
			<tbody>
				{#each now.components as c, k (k)}
					<tr>
						<th scope="row">{k + 1}</th>
						<td>{c.mean[0].toFixed(1)}</td>
						<td>{Math.sqrt(c.variance[0]).toFixed(1)}</td>
						<td>{c.weight.toFixed(2)}</td>
					</tr>
				{/each}
			</tbody>
		</table>
		<p aria-live="polite">
			<strong>A fruit of {weight} g:</strong>
			{percent(0)} component 1 and {percent(1)} component 2.
		</p>
	{/snippet}
</Figure>

<style>
	.bars {
		opacity: 0.35;
	}

	path {
		fill: none;
		stroke-width: 2.5;
	}

	.part {
		stroke-dasharray: 6 4;
	}

	.one {
		stroke: var(--green-strong);
	}

	.two {
		stroke: var(--incorrect);
	}

	.sum {
		stroke: var(--ink);
	}

	.fruit {
		stroke: var(--ink-muted);
		stroke-width: 1.5;
	}
</style>
