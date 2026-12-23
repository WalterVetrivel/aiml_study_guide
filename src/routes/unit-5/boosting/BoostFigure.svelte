<script lang="ts">
	/** Three rounds of AdaBoost on ten examples, with the weights as bars. */
	import Figure from '#lib/viz/core/Figure.svelte';
	import StepControls from '#lib/viz/core/StepControls.svelte';
	import { Stepper, type Step } from '#lib/viz/core/stepper.svelte';
	import Chart from '#lib/viz/charts/Chart.svelte';
	import type { ChartContext } from '#lib/viz/charts/types';
	import { labels, rounds, totals, xs } from './rounds';

	const wrongList = (r: (typeof rounds)[number]) =>
		xs.filter((_, i) => r.predictions[i] !== labels[i]).join(', ');

	type View = Step & { round: number; stump: boolean };
	const steps: View[] = [
		...rounds.flatMap((r, i): View[] => [
			{
				round: i,
				stump: false,
				caption:
					i === 0
						? 'Start: all ten examples have the same weight, 0.1.'
						: `New weights: the examples ${wrongList(rounds[i - 1])} were wrong, so their weights are larger now.`
			},
			{
				round: i,
				stump: true,
				caption: `Round ${i + 1}: the stump predicts + if x is ${r.plusLeft ? 'less' : 'more'} than ${r.threshold}. It is wrong for ${wrongList(r)}. Error ${r.error.toFixed(3)}, vote ${r.vote.toFixed(3)}.`
			}
		]),
		{
			round: rounds.length,
			stump: false,
			caption: 'Final vote: add the votes of the three stumps. All ten answers are correct.'
		}
	];
	const stepper = new Stepper<View>(steps);
	const s = $derived(stepper.current);
	const final = $derived(s.round === rounds.length);
	const r = $derived(rounds[Math.min(s.round, rounds.length - 1)]);
	const heights = $derived(final ? totals : r.weights);
	const top = $derived(final ? 2.5 : 0.2);
	const sign = (v: number) => (v > 0 ? '+' : '−');
	const plain = (v: number) => v.toFixed(final ? 2 : 3).replace('-', '−');
</script>

<Figure
	title="AdaBoost step by step"
	summary="Each bar is the weight of one example. The sign above it is the true class. Wrong examples are red. In the last step, bars show the total vote."
	onkeydown={stepper.onkeydown}
>
	{#snippet visual()}
		<Chart
			label={`AdaBoost. ${s.caption}`}
			xDomain={[-0.7, 9.7]}
			yDomain={final ? [-2.5, 2.5] : [0, top]}
			xLabel="x"
			yLabel={final ? 'Total vote' : 'Weight'}
			xTicks={10}
			height={320}
		>
			{#snippet children(ctx: ChartContext)}
				{#if s.stump}
					{@const from = r.plusLeft ? -0.7 : r.threshold}
					{@const to = r.plusLeft ? r.threshold : 9.7}
					<rect
						class="plus"
						x={ctx.x(from)}
						width={ctx.x(to) - ctx.x(from)}
						y={ctx.y(top)}
						height={ctx.y(0) - ctx.y(top)}
					/>
				{/if}
				{#each xs as x, i (x)}
					{@const v = heights[i]}
					{@const wrong = s.stump && r.predictions[i] !== labels[i]}
					<rect
						class="bar"
						class:wrong
						x={ctx.x(x - 0.3)}
						width={ctx.x(x + 0.3) - ctx.x(x - 0.3)}
						y={ctx.y(Math.max(v, 0))}
						height={Math.abs(ctx.y(0) - ctx.y(v))}
					/>
					<text class="sign" x={ctx.x(x)} y={v >= 0 ? ctx.y(v) - 8 : ctx.y(v) + 20}>
						{sign(labels[i])}
					</text>
				{/each}
				{#if s.stump}
					<line
						class="split"
						x1={ctx.x(r.threshold)}
						x2={ctx.x(r.threshold)}
						y1={ctx.y(0)}
						y2={ctx.y(top)}
					/>
				{/if}
				{#if final}
					<line class="zero" x1={ctx.x(-0.7)} x2={ctx.x(9.7)} y1={ctx.y(0)} y2={ctx.y(0)} />
				{/if}
			{/snippet}
		</Chart>
	{/snippet}
	{#snippet controls()}
		<StepControls {stepper} />
	{/snippet}
	{#snippet results()}
		<p>
			{#if final}
				A total above 0 means +, and a total below 0 means −.
			{:else if s.stump}
				The shaded side is where the stump predicts +. <strong>β:</strong>
				{r.beta.toFixed(3)}.
			{:else}
				The weights add up to 1.
			{/if}
		</p>
	{/snippet}
	{#snippet table()}
		<table>
			<thead>
				<tr>
					<th scope="col">x</th>
					<th scope="col">Class</th>
					<th scope="col">{final ? 'Total vote' : 'Weight'}</th>
				</tr>
			</thead>
			<tbody>
				{#each xs as x, i (x)}
					<tr><td>{x}</td><td>{sign(labels[i])}</td><td>{plain(heights[i])}</td></tr>
				{/each}
			</tbody>
		</table>
	{/snippet}
</Figure>

<style>
	.plus {
		fill: var(--first-tint);
	}

	.bar {
		fill: var(--second-strong);
	}

	.bar.wrong {
		fill: var(--incorrect);
	}

	.sign {
		fill: var(--ink);
		font-size: 20px;
		font-weight: 700;
		text-anchor: middle;
	}

	.split {
		stroke: var(--ink);
		stroke-width: 2;
		stroke-dasharray: 6 4;
	}

	.zero {
		stroke: var(--ink);
		stroke-width: 1.5;
	}
</style>
