<script lang="ts">
	/** Points and lines for the numbers of a worked example, with a table of the points. */
	import Figure from '../core/Figure.svelte';
	import Chart from '../charts/Chart.svelte';
	import Legend from '../charts/Legend.svelte';
	import Line from '../charts/Line.svelte';
	import Scatter from '../charts/Scatter.svelte';
	import type { ChartContext, Point, SeriesInfo } from '../charts/types';

	interface PlotLine {
		points: [x: number, y: number][];
		series?: number;
		/** A dashed line without a colour, for boundaries and distances */
		reference?: boolean;
	}

	interface Props {
		title: string;
		summary: string;
		points?: Point[];
		lines?: PlotLine[];
		legend?: SeriesInfo[];
		xDomain: [number, number];
		yDomain: [number, number];
		xLabel: string;
		yLabel: string;
		height?: number;
		/** Size of the markers */
		size?: number;
		/** The labels to put under their points, where a line would cross them */
		below?: string[];
	}

	let {
		title,
		summary,
		points = [],
		lines = [],
		legend = [],
		xDomain,
		yDomain,
		xLabel,
		yLabel,
		height = 340,
		size = 110,
		below = []
	}: Props = $props();

	const named = $derived(points.some((p) => p.label));
	const grouped = $derived(legend.length > 1 && points.length > 0);
</script>

<Figure {title} {summary} table={points.length ? table : undefined}>
	{#snippet visual()}
		<Chart label={title} {xDomain} {yDomain} {xLabel} {yLabel} {height}>
			{#snippet children(ctx: ChartContext)}
				{#each lines as l, i (i)}
					<Line
						{ctx}
						points={l.points.map(([x, y]) => ({ x, y }))}
						series={l.series ?? 0}
						reference={l.reference}
					/>
				{/each}
				<Scatter {ctx} {points} {size} />
				{#each points.filter((p) => p.label) as p (p.label)}
					<text
						class="name"
						x={ctx.x(p.x) + 9}
						y={ctx.y(p.y) + (below.includes(p.label ?? '') ? 21 : -9)}
					>
						{p.label}
					</text>
				{/each}
			{/snippet}
		</Chart>
		{#if legend.length}<Legend series={legend} />{/if}
	{/snippet}
</Figure>

{#snippet table()}
	<table>
		<thead>
			<tr>
				{#if named}<th>Point</th>{/if}<th>{xLabel}</th><th>{yLabel}</th>
				{#if grouped}<th>Group</th>{/if}
			</tr>
		</thead>
		<tbody>
			{#each points as p, i (i)}
				<tr>
					{#if named}<td>{p.label ?? ''}</td>{/if}<td>{p.x}</td><td>{p.y}</td>
					{#if grouped}<td>{legend[p.series ?? 0]?.label ?? ''}</td>{/if}
				</tr>
			{/each}
		</tbody>
	</table>
{/snippet}

<style>
	.name {
		font-size: 14px;
		font-weight: 600;
		fill: var(--ink);
	}
</style>
