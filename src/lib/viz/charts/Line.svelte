<script lang="ts">
	import { line, curveLinear, curveMonotoneX } from 'd3-shape';
	import type { ChartContext } from './types';
	import { seriesClass } from './shapes';

	interface Props {
		ctx: ChartContext;
		points: { x: number; y: number }[];
		series?: number;
		smooth?: boolean;
		/** Draws a dashed reference line with no colour band */
		reference?: boolean;
	}

	let { ctx, points, series = 0, smooth = false, reference = false }: Props = $props();

	const d = $derived(
		line<{ x: number; y: number }>()
			.x((p) => ctx.x(p.x))
			.y((p) => ctx.y(p.y))
			.curve(smooth ? curveMonotoneX : curveLinear)(points) ?? ''
	);
</script>

{#if reference}
	<path class="reference" {d} />
{:else}
	<path class="line-under {seriesClass(series)}" {d} />
	<path class="line {seriesClass(series)}" {d} />
{/if}
