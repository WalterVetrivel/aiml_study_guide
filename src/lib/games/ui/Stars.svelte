<script lang="ts">
	/** The stars of a level: won, every puzzle right first time, target score beaten */
	let { count }: { count: 0 | 1 | 2 | 3 } = $props();
</script>

<svg viewBox="0 0 84 28" role="img" aria-label={`${count} of 3 stars`}>
	{#each [0, 1, 2] as i (i)}
		<path
			class={{ on: i < count }}
			transform={`translate(${14 + i * 28},14)`}
			d="M0 -11L3.400 -4L11 -3L5.500 2.500L6.800 10L0 6.400L-6.800 10L-5.500 2.500L-11 -3L-3.400 -4z"
		/>
	{/each}
</svg>

<style>
	svg {
		width: 84px;
		height: 28px;
	}
	path {
		fill: var(--surface);
		stroke: var(--edge);
		stroke-linejoin: round;
		stroke-width: 2;
	}
	.on {
		fill: var(--art-lamp);
		stroke: var(--art-samosa-dark);
	}
</style>
