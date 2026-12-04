<script lang="ts">
	/**
	 * A 2D chart with linear axes and gridlines. Marks are drawn by children,
	 * which receive the scales. Renders as responsive SVG.
	 */
	import type { Snippet } from 'svelte';
	import type { ChartContext } from './types';
	import { scaleLinear } from 'd3-scale';

	interface Props {
		/** Accessible name of the chart */
		label: string;
		xDomain: [number, number];
		yDomain: [number, number];
		xLabel?: string;
		yLabel?: string;
		width?: number;
		height?: number;
		xTicks?: number;
		yTicks?: number;
		grid?: boolean;
		format?: (v: number) => string;
		children: Snippet<[ChartContext]>;
		onclick?: (point: { x: number; y: number }) => void;
	}

	let {
		label,
		xDomain,
		yDomain,
		xLabel,
		yLabel,
		width = 560,
		height = 360,
		xTicks = 6,
		yTicks = 5,
		grid = true,
		format = (v) => String(Number(v.toFixed(2))),
		children,
		onclick
	}: Props = $props();

	const margin = { top: 16, right: 20, bottom: 52, left: 60 };
	const innerWidth = $derived(width - margin.left - margin.right);
	const innerHeight = $derived(height - margin.top - margin.bottom);
	const x = $derived(scaleLinear().domain(xDomain).range([0, innerWidth]));
	const y = $derived(scaleLinear().domain(yDomain).range([innerHeight, 0]));
	const ctx = $derived({ x, y, width: innerWidth, height: innerHeight });

	let svg: SVGSVGElement | undefined = $state();

	function handleClick(e: MouseEvent) {
		if (!onclick || !svg) return;
		const pt = svg.createSVGPoint();
		pt.x = e.clientX;
		pt.y = e.clientY;
		const m = svg.getScreenCTM();
		if (!m) return;
		const p = pt.matrixTransform(m.inverse());
		const px = p.x - margin.left;
		const py = p.y - margin.top;
		if (px < 0 || py < 0 || px > innerWidth || py > innerHeight) return;
		onclick({ x: x.invert(px), y: y.invert(py) });
	}
</script>

<!-- Clicking to add a point is a pointer shortcut only. Every figure that uses it also offers
     buttons or sliders that do the same job, so keyboard users lose nothing. -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<svg
	bind:this={svg}
	class="chart"
	viewBox={`0 0 ${width} ${height}`}
	role="img"
	aria-label={label}
	onclick={handleClick}
	class:clickable={!!onclick}
>
	<g transform={`translate(${margin.left},${margin.top})`}>
		{#if grid}
			{#each y.ticks(yTicks) as t (t)}
				<line class="grid-line" x1="0" x2={innerWidth} y1={y(t)} y2={y(t)} />
			{/each}
			{#each x.ticks(xTicks) as t (t)}
				<line class="grid-line" x1={x(t)} x2={x(t)} y1="0" y2={innerHeight} />
			{/each}
		{/if}

		{@render children(ctx)}

		<!-- Axes -->
		<line class="axis-line" x1="0" x2={innerWidth} y1={innerHeight} y2={innerHeight} />
		<line class="axis-line" x1="0" x2="0" y1="0" y2={innerHeight} />
		{#each x.ticks(xTicks) as t (t)}
			<g transform={`translate(${x(t)},${innerHeight})`}>
				<line class="tick-line" y2="6" />
				<text y="20" text-anchor="middle">{format(t)}</text>
			</g>
		{/each}
		{#each y.ticks(yTicks) as t (t)}
			<g transform={`translate(0,${y(t)})`}>
				<line class="tick-line" x2="-6" />
				<text x="-10" dy="0.32em" text-anchor="end">{format(t)}</text>
			</g>
		{/each}
		{#if xLabel}
			<text class="axis-label" x={innerWidth / 2} y={innerHeight + 44} text-anchor="middle">
				{xLabel}
			</text>
		{/if}
		{#if yLabel}
			<text
				class="axis-label"
				transform={`translate(${-46},${innerHeight / 2}) rotate(-90)`}
				text-anchor="middle"
			>
				{yLabel}
			</text>
		{/if}
	</g>
</svg>

<style>
	.clickable {
		cursor: crosshair;
	}
</style>
