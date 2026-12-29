<script lang="ts">
	/** Every game, with the reader's stars. A game without levels is still coming. */
	import { FileText, Hourglass, Play, Trash2, X } from '@lucide/svelte';
	import { SITE_NAME, topicById, topicPath } from '#lib/data/nav';
	import Cover from '#lib/games/art/Cover.svelte';
	import Badge from '#lib/games/art/Badge.svelte';
	import { games, gamePath } from '#lib/games/games';
	import Stars from '#lib/games/ui/Stars.svelte';
	import { href } from '#lib/paths';
	import { progress } from '#lib/stores/games.svelte';

	const cards = games.map((game) => ({
		...game,
		links: game.topics.map((id) => topicById(id)).filter((topic) => topic !== undefined)
	}));

	/** Where the Play button goes: the level the reader was on, or the first one that is not won */
	function target(id: (typeof games)[number]['id']) {
		const { last } = progress;
		const next = progress.next(id);
		if (last?.game === id && progress.isOpen(id, last.level) && !progress.stars(id, last.level))
			return last.level;
		return progress.total(id) ? next : undefined;
	}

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
	<h1>Games</h1>
	<p class="lead">
		Learn by playing. In each game you make choices, solve small puzzles and see an algorithm at
		work. Read the topics of a game first, and you will be ready to win.
	</p>

	<ul>
		{#each cards as game (game.id)}
			<li>
				<Cover game={game.id} />
				<h2>{game.title}</h2>
				{#if game.levels}
					{@const level = target(game.id)}
					<div class="play">
						<a
							class="btn primary"
							href={href(gamePath(game.id)) + (level ? `?level=${level}` : '')}
							aria-label={level ? `Continue ${game.title} at level ${level}` : `Play ${game.title}`}
						>
							<Play size={18} aria-hidden="true" />
							{level ? `Continue at level ${level}` : 'Play'}
						</a>
						<ol aria-label="Your stars">
							{#each game.levels as name, i (name)}
								<li><span>{i + 1}</span><Stars count={progress.stars(game.id, i + 1)} /></li>
							{/each}
						</ol>
						{#if progress.hasBadge(game.id)}
							<p class="badge">
								<span class="medal"><Badge game={game.id} earned /></span>{game.badge}
							</p>
						{/if}
					</div>
				{:else}
					<p class="soon"><Hourglass size={16} aria-hidden="true" /> Coming soon</p>
				{/if}
				<p>{game.summary}</p>
				<div class="topics">
					<h3>Topics in this game</h3>
					<div class="links">
						{#each game.links as topic (topic.id)}
							<a href={href(topicPath(topic))}>
								<FileText size={16} aria-hidden="true" />
								{topic.title}
							</a>
						{/each}
					</div>
				</div>
			</li>
		{/each}
	</ul>

	<div class="saved">
		<p>Your stars are saved in this browser only. They are not sent anywhere.</p>
		{#if asking}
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

	.page > ul {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 440px), 1fr));
		gap: var(--space-5);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.page > ul > li {
		display: grid;
		grid-row: span 5;
		grid-template-rows: subgrid;
		gap: var(--space-3);
		margin: 0;
		padding: var(--space-4);
		border: var(--border-card);
		border-radius: var(--radius);
		background: var(--surface);
	}

	h2,
	h3,
	li p {
		margin: 0;
	}

	h3 {
		font-size: var(--text-body);
	}

	.play {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-3) var(--space-4);
		align-items: center;
	}

	.play ol {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-1) var(--space-3);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.play ol li {
		display: flex;
		gap: var(--space-1);
		align-items: center;
		margin: 0;
	}

	.play ol span {
		color: var(--ink-muted);
		font-size: var(--text-small);
		font-weight: 700;
	}

	.play ol :global(svg) {
		width: 54px;
		height: 18px;
	}

	.badge {
		display: flex;
		gap: var(--space-2);
		align-items: center;
		font-weight: 500;
	}

	.medal {
		width: 36px;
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

	.topics {
		display: grid;
		gap: var(--space-2);
		align-content: start;
	}

	.links {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2) var(--space-4);
	}

	.links a {
		display: inline-flex;
		gap: var(--space-1);
		align-items: center;
		min-height: 24px;
	}
</style>
