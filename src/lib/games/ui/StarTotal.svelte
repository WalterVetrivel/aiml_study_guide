<script lang="ts">
	/** All the stars of one game */
	import { Star } from '@lucide/svelte';
	import { progress } from '#lib/stores/games.svelte';
	import { gameById, type GameId } from '../games';

	let { game }: { game: GameId } = $props();
	const won = $derived(progress.total(game));
	const all = $derived((gameById(game).levels?.length ?? 0) * 3);
</script>

<span class={['total', { some: won }]}>
	<Star size={18} aria-hidden="true" />
	<span>
		<strong>{won}</strong> of {all}<span class="visually-hidden">&nbsp;stars</span>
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
