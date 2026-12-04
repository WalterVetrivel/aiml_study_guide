<script lang="ts">
	import { markerPath, seriesClass } from './shapes';
	import type { SeriesInfo } from './types';

	let { series }: { series: SeriesInfo[] } = $props();
</script>

<ul class="legend">
	{#each series as s, i (s.label)}
		<li>
			<svg class="chart" width="34" height="18" viewBox="-17 -9 34 18" aria-hidden="true">
				{#if s.kind === 'line'}
					<line class="line-under {seriesClass(i)}" x1="-15" x2="15" y1="0" y2="0" />
					<line class="line {seriesClass(i)}" x1="-15" x2="15" y1="0" y2="0" />
				{:else}
					<path class="mark {seriesClass(i)}" d={markerPath(i, 90)} />
				{/if}
			</svg>
			<span>{s.label}</span>
		</li>
	{/each}
</ul>

<style>
	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2) var(--space-4);
		list-style: none;
		margin: 0;
		padding: 0;
		font-size: var(--text-small);
		font-weight: 600;
	}

	li {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
	}

	svg {
		width: 34px;
		height: 18px;
	}
</style>
