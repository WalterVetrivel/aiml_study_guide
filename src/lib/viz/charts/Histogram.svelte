<script lang="ts">
	import type { ChartContext } from './types';
	import { seriesClass } from './shapes';

	interface Bin {
		x0: number;
		x1: number;
		count: number;
	}

	interface Props {
		ctx: ChartContext;
		bins: Bin[];
		series?: number;
	}

	let { ctx, bins, series = 0 }: Props = $props();
</script>

<g>
	{#each bins as b (b.x0)}
		<rect
			class="bar {seriesClass(series)}"
			x={ctx.x(b.x0) + 1}
			y={ctx.y(b.count)}
			width={Math.max(0, ctx.x(b.x1) - ctx.x(b.x0) - 2)}
			height={Math.max(0, ctx.y(0) - ctx.y(b.count))}
		>
			<title>{b.x0} to {b.x1}: {b.count}</title>
		</rect>
	{/each}
</g>
