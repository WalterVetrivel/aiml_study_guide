<script lang="ts">
	/** A grid of cells shaded by value, with the value printed in each cell. */
	import { scaleBand } from 'd3-scale';

	interface Props {
		label: string;
		rows: string[];
		cols: string[];
		/** values[row][col] */
		values: number[][];
		rowLabel?: string;
		colLabel?: string;
		width?: number;
		height?: number;
		format?: (v: number) => string;
		/** Optional cell to outline, for example the current choice */
		selected?: [number, number];
	}

	let {
		label,
		rows,
		cols,
		values,
		rowLabel,
		colLabel,
		width = 560,
		height = 360,
		format = (v) => String(Number(v.toFixed(2))),
		selected
	}: Props = $props();

	// Leave room on the left for the longest row name (about 7.5 px per character)
	const m = $derived({
		top: 16,
		right: 16,
		bottom: 52,
		left: 20 + Math.max(...rows.map((r) => r.length)) * 7.5 + (rowLabel ? 26 : 0)
	});
	const iw = $derived(width - m.left - m.right);
	const ih = $derived(height - m.top - m.bottom);
	const x = $derived(scaleBand<string>().domain(cols).range([0, iw]).padding(0.04));
	const y = $derived(scaleBand<string>().domain(rows).range([0, ih]).padding(0.04));
	const flat = $derived(values.flat());
	const lo = $derived(Math.min(...flat));
	const hi = $derived(Math.max(...flat));
	const t = (v: number) => (hi === lo ? 0.5 : (v - lo) / (hi - lo));
</script>

<svg class="chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label}>
	<g transform={`translate(${m.left},${m.top})`}>
		{#each rows as r, ri (r)}
			{#each cols as c, ci (c)}
				{@const v = values[ri][ci]}
				<rect
					class="seq mark"
					class:selected={selected?.[0] === ri && selected?.[1] === ci}
					x={x(c)}
					y={y(r)}
					width={x.bandwidth()}
					height={y.bandwidth()}
					fill-opacity={0.1 + 0.9 * t(v)}
				/>
				<text
					class="value-label halo"
					x={(x(c) ?? 0) + x.bandwidth() / 2}
					y={(y(r) ?? 0) + y.bandwidth() / 2}
					dy="0.32em"
					text-anchor="middle"
				>
					{format(v)}
				</text>
			{/each}
			<text x="-8" y={(y(r) ?? 0) + y.bandwidth() / 2} dy="0.32em" text-anchor="end">{r}</text>
		{/each}
		{#each cols as c (c)}
			<text x={(x(c) ?? 0) + x.bandwidth() / 2} y={ih + 18} text-anchor="middle">{c}</text>
		{/each}
		{#if colLabel}
			<text class="axis-label" x={iw / 2} y={ih + 42} text-anchor="middle">{colLabel}</text>
		{/if}
		{#if rowLabel}
			<text
				class="axis-label"
				transform={`translate(${-m.left + 14},${ih / 2}) rotate(-90)`}
				text-anchor="middle"
			>
				{rowLabel}
			</text>
		{/if}
	</g>
</svg>
