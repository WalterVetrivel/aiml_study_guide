<script lang="ts">
	/** The games are not built yet. This page says what is coming and which topics to read first. */
	import { FileText, Hourglass } from '@lucide/svelte';
	import { SITE_NAME, topicById, topicPath } from '#lib/data/nav';
	import Cover from '#lib/games/art/Cover.svelte';
	import { games } from '#lib/games/games';
	import { href } from '#lib/paths';

	const cards = games.map((game) => ({
		...game,
		links: game.topics.map((id) => topicById(id)).filter((topic) => topic !== undefined)
	}));
</script>

<svelte:head>
	<title>Games | {SITE_NAME}</title>
	<meta
		name="description"
		content="Coming soon: four mini-games to practise agents, search, Bayes' rule and machine learning."
	/>
</svelte:head>

<div class="page">
	<h1>Games</h1>
	<p class="lead">
		Four mini-games are coming soon. In each one you make choices, solve small puzzles and see an
		algorithm at work. Read the topics below now, and you will be ready to play.
	</p>

	<ul>
		{#each cards as game (game.id)}
			<li>
				<Cover game={game.id} />
				<h2>{game.title}</h2>
				<p class="soon"><Hourglass size={16} aria-hidden="true" /> Coming soon</p>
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
</div>

<style>
	.page {
		display: grid;
		gap: var(--space-5);
		padding: var(--space-4) 0 var(--space-6);
	}

	ul {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 440px), 1fr));
		gap: var(--space-5);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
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

	.soon {
		display: inline-flex;
		gap: var(--space-1);
		align-items: center;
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
