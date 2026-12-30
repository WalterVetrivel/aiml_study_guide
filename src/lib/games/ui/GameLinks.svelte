<script lang="ts">
	/** The games that practise a topic, after its quiz */
	import { ArrowRight, Gamepad2 } from '@lucide/svelte';
	import { href } from '#lib/paths';
	import { gamePath, gamesForTopic } from '../games';

	let { topic }: { topic: string } = $props();
	const games = $derived(gamesForTopic(topic));
</script>

{#if games.length}
	<section aria-labelledby="games">
		<h2 id="games" data-toc-group="revise" data-toc-label="Games">
			<Gamepad2 size={24} aria-hidden="true" /> Games
		</h2>
		<p>Play a game to practise this topic.</p>
		<div class="list">
			{#each games as game (game.id)}
				<a class="card clickable" href={href(gamePath(game.id))}>
					<span class="icon" aria-hidden="true"><Gamepad2 size={22} /></span>
					<span class="text">
						<span class="title">Play {game.title}</span>
						<span>{game.summary}</span>
					</span>
					<ArrowRight size={20} aria-hidden="true" />
				</a>
			{/each}
		</div>
	</section>
{/if}

<style>
	section {
		margin-top: var(--space-7);
	}
	h2 {
		display: flex;
		align-items: center;
		gap: 10px;
		margin: 0 0 var(--space-2);
	}
	h2 :global(svg) {
		color: var(--second-ink);
	}
	.list {
		display: grid;
		gap: var(--space-3);
		margin-top: var(--space-4);
	}
	a {
		/* The border under the pointer has the colour of the title */
		--hover-line: var(--accent-ink);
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
		section {
			display: none;
		}
	}
</style>
