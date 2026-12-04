<script lang="ts">
	/** ROC curve with the chance diagonal and the area under the curve. */
	import Chart from './Chart.svelte';
	import type { ChartContext } from './types';
	import Line from './Line.svelte';
	import Scatter from './Scatter.svelte';

	interface Props {
		points: { fpr: number; tpr: number }[];
		/** The current threshold's point, highlighted */
		current?: { fpr: number; tpr: number };
		width?: number;
		height?: number;
	}

	let { points, current, width = 420, height = 380 }: Props = $props();

	const sorted = $derived([...points].sort((a, b) => a.fpr - b.fpr || a.tpr - b.tpr));
	const auc = $derived(
		sorted.reduce((sum, p, i) => {
			if (i === 0) return sum;
			const q = sorted[i - 1];
			return sum + ((p.fpr - q.fpr) * (p.tpr + q.tpr)) / 2;
		}, 0)
	);
</script>

<Chart
	label={`ROC curve, area under the curve ${auc.toFixed(2)}`}
	xDomain={[0, 1]}
	yDomain={[0, 1]}
	xLabel="False positive rate"
	yLabel="True positive rate"
	{width}
	{height}
>
	{#snippet children(ctx: ChartContext)}
		<Line
			{ctx}
			reference
			points={[
				{ x: 0, y: 0 },
				{ x: 1, y: 1 }
			]}
		/>
		<Line {ctx} points={sorted.map((p) => ({ x: p.fpr, y: p.tpr }))} />
		{#if current}
			<Scatter {ctx} points={[{ x: current.fpr, y: current.tpr, series: 1, selected: true }]} />
		{/if}
		<text class="value-label halo" x={ctx.width - 8} y={ctx.height - 12} text-anchor="end">
			AUC = {auc.toFixed(2)}
		</text>
	{/snippet}
</Chart>
