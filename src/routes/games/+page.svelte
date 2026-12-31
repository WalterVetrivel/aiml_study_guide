<script lang="ts">
	/** Every game, with the reader's stars. A game without levels is still coming. */
	import { session } from '#lib/stores/session.svelte';
	import SavedNote from '#lib/components/student/SavedNote.svelte';
	import { Hourglass, Play, Trash2, X } from '@lucide/svelte';
	import { SITE_NAME } from '#lib/data/nav';
	import Badge from '#lib/games/art/Badge.svelte';
	import Cover from '#lib/games/art/Cover.svelte';
	import Parade from '#lib/games/art/Parade.svelte';
	import { games } from '#lib/games/games';
	import { gameToContinue, levelToPlay, playPath } from '#lib/games/ui/continue';
	import Rewards from '#lib/games/ui/Rewards.svelte';
	import StarTotal from '#lib/games/ui/StarTotal.svelte';
	import { href } from '#lib/paths';
	import { progress } from '#lib/stores/games.svelte';

	const onward = $derived(gameToContinue());
	let asking = $state(false);
</script>

<svelte:head>
	<title>Games | {SITE_NAME}</title>
	<meta
		name="description"
		content="Mini-games to practise agents, search, Bayes' rule and machine learning."
	/>
</svelte:head>

<div class="page">
	<header class="hero">
		<div class="art"><Parade /></div>
		<div class="text">
			<h1>Games</h1>
			<p>Make choices, solve small puzzles and see an algorithm at work.</p>
			{#if onward}
				<a class="btn primary" href={href(playPath(onward.game.id))}>
					<Play size={18} aria-hidden="true" /> Continue {onward.game.title}
				</a>
				<p class="where">
					Level {onward.level}, {onward.game.levels?.[onward.level - 1]}
				</p>
			{:else if !progress.any}
				<a class="btn primary" href={href(playPath(games[0].id))}>
					<Play size={18} aria-hidden="true" /> Start with {games[0].title}
				</a>
			{/if}
		</div>
	</header>

	<div class="layout">
		<ul>
			{#each games as game (game.id)}
				<li class={['card', { clickable: game.levels }]}>
					<div class="cover"><Cover game={game.id} /></div>
					<h2>{game.title}</h2>
					{#if game.levels}
						{@const level = levelToPlay(game.id)}
						<div class="stars">
							<StarTotal game={game.id} />
							{#if progress.hasBadge(game.id)}
								<span class="medal"><Badge game={game.id} earned /></span>
								<span class="visually-hidden">Badge: {game.badge}</span>
							{/if}
						</div>
						<p>{game.summary}</p>
						<a
							class="btn"
							href={href(playPath(game.id))}
							aria-label={level
								? `Continue at level ${level}: ${game.title}`
								: `Play ${game.title}`}
						>
							<Play size={18} aria-hidden="true" />
							{level ? `Continue at level ${level}` : 'Play'}
						</a>
					{:else}
						<p class="soon"><Hourglass size={16} aria-hidden="true" /> Coming soon</p>
						<p>{game.summary}</p>
					{/if}
				</li>
			{/each}
		</ul>
		<aside aria-label="Your stars and badges"><Rewards /></aside>
	</div>

	<div class="saved">
		<p><SavedNote /></p>
		{#if session.user}
			<!-- Teachers follow the games too, so stars cannot be deleted from here -->
		{:else if asking}
			<div class="sure" role="group" aria-label="Delete your stars?">
				<p>Delete all your stars and badges? You cannot get them back.</p>
				<button
					type="button"
					class="btn"
					onclick={() => {
						progress.clear();
						asking = false;
					}}
				>
					<Trash2 size={18} aria-hidden="true" /> Delete
				</button>
				<button type="button" class="btn" onclick={() => (asking = false)}>
					<X size={18} aria-hidden="true" /> Keep them
				</button>
			</div>
		{:else if progress.any}
			<button type="button" class="btn" onclick={() => (asking = true)}>
				<Trash2 size={18} aria-hidden="true" /> Delete my stars
			</button>
		{/if}
	</div>
</div>

<style>
	.page {
		display: grid;
		gap: var(--space-5);
		padding: var(--space-4) 0 var(--space-6);
	}

	.hero {
		position: relative;
		display: flex;
		align-items: center;
		min-height: 280px;
		padding: var(--space-4) var(--space-6);
		overflow: hidden;
		border: var(--border-card);
		border-radius: var(--radius);
		background: var(--sky);
	}

	.art {
		position: absolute;
		inset: 0;
	}

	.text {
		position: relative;
		display: grid;
		gap: var(--space-2);
		justify-items: start;
		width: min(100%, 340px);
		padding: var(--space-4) var(--space-5);
		border: var(--border-card);
		border-radius: var(--radius);
		background: color-mix(in srgb, var(--surface) 88%, transparent);
		backdrop-filter: blur(6px);
	}

	h1,
	h2,
	p {
		margin: 0;
	}

	.where {
		color: var(--ink-muted);
		font-size: var(--text-small);
	}

	.layout {
		display: grid;
		grid-template-columns: minmax(0, 1fr) var(--rightnav-width);
		gap: var(--space-5);
		align-items: start;
	}

	/* Stays in view beside the games, like the menu of a topic page. It has no scroll bar of its own: the end of a tall panel shows at the end of the list. */
	aside {
		position: sticky;
		top: calc(var(--topbar-height) + var(--space-4));
	}

	.layout > ul {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: var(--space-4);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.card {
		position: relative;
		display: grid;
		grid-row: span 5;
		grid-template-rows: subgrid;
		gap: var(--space-2);
		margin: 0;
		padding: var(--space-3);
	}

	h2 {
		font-size: var(--text-sub);
	}

	.card p {
		color: var(--ink-muted);
	}

	.stars {
		display: flex;
		gap: var(--space-3);
		align-items: center;
		min-height: 32px;
	}

	.medal {
		width: 26px;
	}

	.card .btn {
		justify-content: center;
	}

	/* The whole card opens the game */
	.card .btn::after {
		content: '';
		position: absolute;
		inset: 0;
	}

	@media (max-width: 1239px) {
		.layout {
			grid-template-columns: minmax(0, 1fr);
		}

		.layout > ul {
			grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr));
		}

		aside {
			position: static;
		}
	}

	@media (max-width: 859px) {
		.hero {
			display: block;
			min-height: 0;
			padding: var(--space-4) var(--space-4) 170px;
		}

		.art {
			inset: auto 0 0;
			height: 300px;
		}

		.text {
			width: auto;
		}
	}

	/* The picture goes beside the name */
	@media (max-width: 559px) {
		.card {
			grid-template-rows: none;
			grid-template-columns: 128px minmax(0, 1fr);
			gap: var(--space-1) var(--space-3);
		}

		.cover {
			grid-row: span 2;
			align-self: center;
		}

		h2 {
			align-self: end;
		}

		.card p,
		.card .btn {
			grid-column: 1 / -1;
		}

		.card .btn {
			margin-top: var(--space-2);
		}
	}

	.saved,
	.sure {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2) var(--space-4);
		align-items: center;
	}

	.saved p {
		margin: 0;
		color: var(--ink-muted);
		font-size: var(--text-small);
	}

	.soon {
		display: inline-flex;
		gap: var(--space-1);
		align-items: center;
		align-self: start;
		justify-self: start;
		padding: 2px var(--space-2);
		border-radius: var(--radius);
		background: var(--note);
		font-size: var(--text-small);
		font-weight: 500;
	}
</style>
