<script lang="ts">
	/** Accuracy of a majority vote of independent learners. */
	import Figure from '#lib/viz/core/Figure.svelte';
	import Slider from '#lib/viz/core/Slider.svelte';
	import Chart from '#lib/viz/charts/Chart.svelte';
	import type { ChartContext } from '#lib/viz/charts/types';
	import Line from '#lib/viz/charts/Line.svelte';
	import { majorityAccuracy } from './combine';

	const MAX = 25;
	let p = $state(0.7);
	let voters = $state(3);
	const curve = $derived(
		Array.from({ length: (MAX + 1) / 2 }, (_, i) => ({
			x: 2 * i + 1,
			y: majorityAccuracy(2 * i + 1, p)
		}))
	);
	const now = $derived(majorityAccuracy(voters, p));
	const percent = (v: number) => `${(v * 100).toFixed(1)}%`;
</script>

<Figure
	title="Accuracy of a majority vote"
	summary="All the learners are independent and have the same accuracy. The dashed line is one learner alone."
>
	{#snippet visual()}
		<Chart
			label={`Accuracy of a majority vote for 1 to ${MAX} learners, each correct ${percent(p)} of the time`}
			xDomain={[0, 26]}
			yDomain={[0, 1]}
			xLabel="Number of learners L"
			yLabel="Accuracy of the group"
		>
			{#snippet children(ctx: ChartContext)}
				<line class="alone" x1={ctx.x(0)} x2={ctx.x(26)} y1={ctx.y(p)} y2={ctx.y(p)} />
				<Line {ctx} points={curve} />
				<circle class="dot" cx={ctx.x(voters)} cy={ctx.y(now)} r="7" />
			{/snippet}
		</Chart>
	{/snippet}
	{#snippet controls()}
		<Slider label="Number of learners L" bind:value={voters} min={1} max={MAX} step={2} />
		<Slider
			label="Accuracy of each learner p"
			bind:value={p}
			min={0.3}
			max={0.9}
			step={0.05}
			format={(v: number) => v.toFixed(2)}
		/>
	{/snippet}
	{#snippet results()}
		<p aria-live="polite">
			<strong>One learner:</strong>
			{percent(p)}. <strong>Majority of {voters}:</strong>
			{percent(now)}.
			{#if p < 0.5}
				Each learner is worse than guessing, so voting does not help.
			{/if}
		</p>
	{/snippet}
</Figure>

<style>
	.alone {
		stroke: var(--ink-muted);
		stroke-width: 1.5;
		stroke-dasharray: 5 4;
	}

	.dot {
		fill: var(--first-strong);
		stroke: var(--surface);
		stroke-width: 2;
	}
</style>
