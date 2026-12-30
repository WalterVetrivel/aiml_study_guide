<script lang="ts">
	/** The medal of an achievement. A hidden one shows a question mark until it is won. */
	import type { Achievement } from '#lib/data/achievements';
	import Medal from '#lib/games/art/Medal.svelte';

	let { achievement, earned = false }: { achievement: Achievement; earned?: boolean } = $props();
	const secret = $derived(achievement.group === 'Hidden' && !earned);
</script>

<Medal {earned}>
	{#if secret}
		<path d="M-8 -7a8 8 0 1 1 11.500 7.200q-3.500 1.800 -3.500 6.300M0 14h.1" />
	{:else}
		<g transform="translate(-15,-15)"><achievement.icon size={30} aria-hidden="true" /></g>
	{/if}
</Medal>

<style>
	g {
		color: var(--mark);
	}
	path {
		fill: none;
		stroke: var(--mark);
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-width: 4;
	}
</style>
