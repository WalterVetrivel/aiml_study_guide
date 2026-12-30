<svelte:options namespace="svg" />

<script lang="ts">
	/** A house on the map of Pizza Hubs, 22 wide. Its roof has the colour of its hub. (0, 0) is in the middle. */
	let { hub }: { hub?: number } = $props();
</script>

<path class="wall" d="M-8 -1V9H8V-1z" /><path
	class={['roof', hub !== undefined && `hub-${hub}`]}
	d="M-12 0L0 -11L12 0z"
/><path class="door" d="M-2.5 9V3h5v6z" />

<style>
	.wall {
		fill: var(--art-white);
		stroke: var(--art-outline);
		stroke-width: 1;
	}
	.roof {
		fill: var(--art-metal);
		stroke: var(--art-outline);
		stroke-linejoin: round;
		stroke-width: 1;
	}
	.door {
		fill: var(--art-wood-dark);
	}
	.hub-0 {
		fill: var(--first-strong);
	}
	.hub-1 {
		fill: var(--second-strong);
	}
	.hub-2 {
		fill: var(--art-lamp);
	}
	.hub-3 {
		fill: var(--art-leaf-dark);
	}
	.hub-4 {
		fill: var(--art-water);
	}
	.hub-5 {
		fill: var(--art-outline);
	}
</style>
