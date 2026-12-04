<script lang="ts">
	/** Shades the chart area by the class a model predicts at each point. */
	import type { ChartContext } from './types';
	import { seriesClass } from './shapes';

	interface Props {
		ctx: ChartContext;
		predict: (x: number, y: number) => number;
		xDomain: [number, number];
		yDomain: [number, number];
		resolution?: number;
	}

	let { ctx, predict, xDomain, yDomain, resolution = 40 }: Props = $props();

	const cells = $derived.by(() => {
		const out: { x: number; y: number; w: number; h: number; c: number }[] = [];
		const w = ctx.width / resolution;
		const h = ctx.height / resolution;
		for (let i = 0; i < resolution; i++) {
			for (let j = 0; j < resolution; j++) {
				const x = xDomain[0] + ((i + 0.5) / resolution) * (xDomain[1] - xDomain[0]);
				const y = yDomain[1] - ((j + 0.5) / resolution) * (yDomain[1] - yDomain[0]);
				out.push({ x: i * w, y: j * h, w: w + 0.5, h: h + 0.5, c: predict(x, y) });
			}
		}
		return out;
	});
</script>

<g class="regions" aria-hidden="true">
	{#each cells as cell, i (i)}
		<rect
			class="region {seriesClass(cell.c)}"
			x={cell.x}
			y={cell.y}
			width={cell.w}
			height={cell.h}
			fill-opacity="0.28"
		/>
	{/each}
</g>
