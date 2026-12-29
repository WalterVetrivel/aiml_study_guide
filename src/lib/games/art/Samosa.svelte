<svelte:options namespace="svg" />

<script lang="ts">
	/** The plate of samosas, 140 wide. (0, 0) is the middle of the plate. */
	let { count = 3 }: { count?: 0 | 1 | 2 | 3 } = $props();
	const places = [
		[0, -4],
		[-30, 2],
		[30, 2]
	];
</script>

<g>
	<ellipse class="rim" cy="10" rx="70" ry="17" />
	<ellipse class="plate" cy="7" rx="70" ry="17" />
	<ellipse class="well" cy="8" rx="50" ry="10" />
	{#each places.slice(0, count) as [x, y] (x)}
		<g transform={`translate(${x},${y})`}>
			<path class="body" d="M-26 12Q-8 -16 0 -34Q8 -16 26 12Q0 22 -26 12z" />
			<path class="fold" d="M0 -30Q4 -8 18 11M-18 12q18 6 36 0" />
		</g>
	{:else}
		<path class="body" d="M-18 6h5v4h-5zM-4 10h4v4h-4zM10 4h6v4h-6zM22 9h3v3h-3zM-30 9h3v3h-3z" />
	{/each}
</g>

<style>
	.rim {
		fill: var(--art-metal-dark);
	}
	.plate {
		fill: var(--art-white);
	}
	.well {
		fill: var(--art-metal);
		opacity: 0.45;
	}
	.body {
		fill: var(--art-samosa);
	}
	.fold {
		fill: none;
		stroke: var(--art-samosa-dark);
		stroke-linecap: round;
		stroke-width: 3;
	}
</style>
