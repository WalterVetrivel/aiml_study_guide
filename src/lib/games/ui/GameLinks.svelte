<script lang="ts">
	/** The games that practise a topic, at the end of its page */
	import { ArrowRight, Gamepad2 } from '@lucide/svelte';
	import { href } from '#lib/paths';
	import { gamePath, gamesForTopic } from '../games';

	let { topic }: { topic: string } = $props();
</script>

{#each gamesForTopic(topic) as game (game.id)}
	<a class="card clickable" href={href(gamePath(game.id))}>
		<span class="icon" aria-hidden="true"><Gamepad2 size={22} /></span>
		<span class="text">
			<span class="title">Play {game.title}</span>
			<span>{game.summary}</span>
		</span>
		<ArrowRight size={20} aria-hidden="true" />
	</a>
{/each}

<style>
	a {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) auto;
		gap: var(--space-4);
		align-items: center;
		padding: var(--space-3) var(--space-4);
		color: var(--ink);
		text-decoration: none;
	}
	a:hover {
		color: var(--ink);
	}
	.icon {
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		border-radius: var(--radius);
		background: var(--accent);
	}
	.text {
		display: grid;
	}
	.title {
		color: var(--accent-ink);
		font-family: var(--font-head);
		font-weight: 700;
	}

	@media print {
		a {
			display: none;
		}
	}
</style>
