<script lang="ts">
	/** All the stars of one game, or of every game */
	import { Star } from '@lucide/svelte';
	import { progress } from '#lib/stores/games.svelte';
	import { games, type GameId } from '../games';

	let { game }: { game?: GameId } = $props();
	const counted = $derived(games.filter(({ id }) => !game || id === game));
	const won = $derived(counted.reduce((sum, { id }) => sum + progress.total(id), 0));
	const all = $derived(counted.reduce((sum, { levels = [] }) => sum + levels.length * 3, 0));
</script>

<span class={['total', { some: won }]}>
	<Star size={18} aria-hidden="true" />
	<span>
		<strong>{won}</strong> of {all}<span class={{ 'visually-hidden': game }}>&nbsp;stars</span>
	</span>
</span>

<style>
	.total {
		display: inline-flex;
		gap: var(--space-1);
		align-items: center;
		white-space: nowrap;
	}
	.total > :global(svg) {
		flex: none;
		color: var(--edge);
	}
	.some > :global(svg) {
		fill: var(--art-lamp);
		color: var(--art-samosa-dark);
	}
</style>
