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
	<svg class="shapes" viewBox="0 0 248 600" preserveAspectRatio="xMaxYMin slice" aria-hidden="true">
		<path d="M196 14l12 26 29 4 -21 20 5 28 -25 -14 -25 14 5 -28 -21 -20 29 -4z" />
		<path d="M-14 118h36v36h36v36H22v36h-36v-36h-36v-36h36z" />
		<circle cx="222" cy="262" r="40" /><circle cx="172" cy="306" r="18" />
		<path d="M34 398l14 30 33 4 -24 23 6 32 -29 -16 -29 16 6 -32 -24 -23 33 -4z" />
		<path d="M176 500h34v34h34v34h-34v34h-34v-34h-34v-34h34z" />
	</svg>
	<section aria-labelledby="your-stars">
		<h2 id="your-stars">Your stars</h2>
		<p class={['count', { some: won }]}>
			<Star size={52} aria-hidden="true" />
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
		position: relative;
		display: grid;
		gap: var(--space-5);
		padding: var(--space-5) var(--space-4);
		overflow: hidden;
		border: var(--border-card);
		border-radius: var(--radius);
		background: var(--second-strong);
		color: var(--on-strong);
	}
	.shapes {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		fill: var(--on-strong);
		opacity: 0.08;
	}
	section {
		position: relative;
		display: grid;
		gap: var(--space-2);
		align-content: start;
	}
	h2,
	p,
	ul {
		margin: 0;
		color: inherit;
	}
	h2 {
		font-size: var(--text-section);
	}
	.count {
		display: flex;
		gap: var(--space-3);
		align-items: center;
	}
	.count strong {
		font-family: var(--font-head);
		font-size: var(--text-page);
		line-height: 1;
	}
	.small strong {
		font-size: var(--text-section);
	}
	.count > :global(svg) {
		flex: none;
		transform: rotate(-8deg);
	}
	.some > :global(svg) {
		fill: var(--art-lamp);
		color: var(--art-lamp);
	}
	.bar {
		width: 100%;
		height: 8px;
		border-radius: var(--radius);
	}
	.track {
		fill: var(--on-strong);
		opacity: 0.25;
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
	.medal {
		transform: rotate(-5deg);
	}
	.earned li:nth-child(even) .medal {
		transform: rotate(5deg);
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
		font-size: var(--text-small);
	}
	.hint {
		font-size: var(--text-small);
	}
	.left {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
		/* Only the outline of a badge that is still to win */
		--surface: transparent;
		--surface-muted: transparent;
		--edge: var(--on-strong);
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
