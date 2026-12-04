<script lang="ts">
	/** Vertical bar chart for named categories, with value labels. */
	import { scaleBand, scaleLinear } from 'd3-scale';
	import { seriesClass } from './shapes';

	interface Props {
		label: string;
		data: { label: string; value: number }[];
		yLabel?: string;
		max?: number;
		width?: number;
		height?: number;
		series?: number;
		format?: (v: number) => string;
	}

	let {
		label,
		data,
		yLabel,
		max,
		width = 560,
		height = 320,
		series = 0,
		format = (v) => String(Number(v.toFixed(2)))
	}: Props = $props();

	const m = { top: 24, right: 16, bottom: 48, left: 60 };
	const iw = $derived(width - m.left - m.right);
	const ih = $derived(height - m.top - m.bottom);
	const x = $derived(
		scaleBand<string>()
			.domain(data.map((d) => d.label))
			.range([0, iw])
			.padding(0.25)
	);
	const y = $derived(
		scaleLinear()
			.domain([0, max ?? Math.max(...data.map((d) => d.value), 1)])
			.nice()
			.range([ih, 0])
	);
</script>

<svg class="chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label}>
	<g transform={`translate(${m.left},${m.top})`}>
		{#each y.ticks(5) as t (t)}
			<line class="grid-line" x1="0" x2={iw} y1={y(t)} y2={y(t)} />
			<text x="-10" y={y(t)} dy="0.32em" text-anchor="end">{format(t)}</text>
		{/each}
		{#each data as d (d.label)}
			<rect
				class="bar {seriesClass(series)}"
				x={x(d.label)}
				y={y(d.value)}
				width={x.bandwidth()}
				height={ih - y(d.value)}
			/>
			<text
				class="value-label halo"
				x={(x(d.label) ?? 0) + x.bandwidth() / 2}
				y={y(d.value) - 6}
				text-anchor="middle"
			>
				{format(d.value)}
			</text>
			<text x={(x(d.label) ?? 0) + x.bandwidth() / 2} y={ih + 20} text-anchor="middle">
				{d.label}
			</text>
		{/each}
		<line class="axis-line" x1="0" x2={iw} y1={ih} y2={ih} />
		<line class="axis-line" x1="0" x2="0" y1="0" y2={ih} />
		{#if yLabel}
			<text
				class="axis-label"
				transform={`translate(-46,${ih / 2}) rotate(-90)`}
				text-anchor="middle"
			>
				{yLabel}
			</text>
		{/if}
	</g>
</svg>
