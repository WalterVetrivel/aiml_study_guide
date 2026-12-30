<script lang="ts">
	/** All the stars and badges of the reader. It is beside the games on a wide screen, and below them on a phone. */
	import { Star } from '@lucide/svelte';
	import { progress } from '#lib/stores/games.svelte';
	import Badge from '../art/Badge.svelte';
	import { games } from '../games';

	const playable = games.filter(({ levels }) => levels);
	const all = playable.reduce((sum, { levels = [] }) => sum + levels.length * 3, 0);
	const won = $derived(playable.reduce((sum, { id }) => sum + progress.total(id), 0));
	const earned = $derived(playable.filter(({ id }) => progress.hasBadge(id)));
	const left = $derived(playable.filter(({ id }) => !progress.hasBadge(id)));
</script>

<div class="rewards">
	<section aria-labelledby="your-stars">
		<h2 id="your-stars">Your stars</h2>
		<p class={['count', { some: won }]}>
			<Star size={36} aria-hidden="true" />
			<span><strong>{won}</strong> of {all}</span>
		</p>
		<svg class="bar" viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true">
			<rect class="track" width="100" height="8" />
			<rect class="fill" width={(won / all) * 100} height="8" />
		</svg>
	</section>

	<section aria-labelledby="your-badges">
		<h2 id="your-badges">Your badges</h2>
		<p class="count small"><span><strong>{earned.length}</strong> of {playable.length}</span></p>
		{#if earned.length}
			<ul class="earned">
				{#each earned as game (game.id)}
					<li>
						<span class="medal"><Badge game={game.id} earned /></span>
						<span><strong>{game.badge}</strong><span class="from">{game.title}</span></span>
					</li>
				{/each}
			</ul>
		{/if}
		{#if left.length}
			<p class="hint">
				{earned.length ? 'Still to win:' : 'Win the last level of a game to get its badge.'}
			</p>
			<ul class="left">
				{#each left as game (game.id)}
					<li>
						<Badge game={game.id} /><span class="visually-hidden">{game.badge}, {game.title}</span>
					</li>
				{/each}
			</ul>
		{/if}
	</section>
</div>

<style>
	.rewards {
		display: grid;
		gap: var(--space-5);
		padding: var(--space-4);
		border: var(--border-card);
		border-radius: var(--radius);
		background: var(--surface);
	}
	section {
		display: grid;
		gap: var(--space-2);
		align-content: start;
	}
	h2,
	p,
	ul {
		margin: 0;
	}
	h2 {
		font-size: var(--text-sub);
	}
	.count {
		display: flex;
		gap: var(--space-2);
		align-items: center;
		color: var(--ink-muted);
	}
	.count strong {
		color: var(--ink);
		font-family: var(--font-head);
		font-size: var(--text-page);
		line-height: 1;
	}
	.small strong {
		font-size: var(--text-section);
	}
	.count > :global(svg) {
		flex: none;
		color: var(--edge);
	}
	.some > :global(svg) {
		fill: var(--art-lamp);
		color: var(--art-samosa-dark);
	}
	.bar {
		width: 100%;
		height: 8px;
		border-radius: var(--radius);
	}
	.track {
		fill: var(--line);
	}
	.fill {
		fill: var(--art-lamp);
	}
	ul {
		padding: 0;
		list-style: none;
	}
	.earned {
		display: grid;
		gap: var(--space-2);
	}
	.earned li {
		display: grid;
		grid-template-columns: 44px minmax(0, 1fr);
		gap: var(--space-3);
		align-items: center;
		line-height: var(--leading-tight);
	}
	.from {
		display: block;
		color: var(--ink-muted);
		font-size: var(--text-small);
	}
	.hint {
		color: var(--ink-muted);
		font-size: var(--text-small);
	}
	.left {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}
	.left li {
		width: 32px;
	}

	@media (min-width: 640px) and (max-width: 1239px) {
		.rewards {
			grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
		}
		.earned {
			grid-template-columns: 1fr 1fr;
		}
	}
</style>
