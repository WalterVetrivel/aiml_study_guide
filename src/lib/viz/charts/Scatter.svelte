<script lang="ts">
	import type { ChartContext } from './types';
	import { markerPath, seriesClass } from './shapes';
	import type { Point } from './types';

	interface Props {
		ctx: ChartContext;
		points: Point[];
		size?: number;
	}

	let { ctx, points, size = 80 }: Props = $props();
</script>

<g class="scatter">
	{#each points as p, i (i)}
		<path
			class="mark {seriesClass(p.series ?? 0)}"
			class:selected={p.selected}
			d={markerPath(p.series ?? 0, p.selected ? size * 2 : size)}
			transform={`translate(${ctx.x(p.x)},${ctx.y(p.y)})`}
		>
			{#if p.label}<title>{p.label}</title>{/if}
		</path>
	{/each}
</g>
