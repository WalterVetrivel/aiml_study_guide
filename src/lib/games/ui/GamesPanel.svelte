<script lang="ts">
	/** The games on the home page: four pictures, pinned up like snapshots */
	import { Gamepad2 } from '@lucide/svelte';
	import { href } from '#lib/paths';
	import Cover from '../art/Cover.svelte';
	import { games, gamePath } from '../games';

	const shown = games.filter((game) => game.levels).slice(0, 4);
</script>

<section class="panel" aria-labelledby="games">
	<svg
		class="shapes"
		viewBox="0 0 1200 300"
		preserveAspectRatio="xMinYMid slice"
		aria-hidden="true"
	>
		<path d="M40 -10h44v44h44v44H84v44H40V78H-4V34h44z" />
		<circle cx="330" cy="292" r="46" /><circle cx="410" cy="246" r="30" />
		<path d="M250 20l10 21 23 3 -17 16 4 23 -20 -11 -20 11 4 -23 -17 -16 23 -3z" />
		<path d="M1120 214l16 34 37 5 -27 26 6 37 -32 -18 -32 18 6 -37 -27 -26 37 -5z" />
		<path d="M700 -30h40v40h40v40h-40v40h-40v-40h-40v-40h40z" />
	</svg>
	<div class="text">
		<h2 id="games">Games</h2>
		<p>Program a robot, drive a van, catch a thief and keep your job. Win stars and earn badges.</p>
		<a class="btn" href={href('/games')}>
			<Gamepad2 size={20} aria-hidden="true" /> See all the games
		</a>
	</div>
	<ul>
		{#each shown as game (game.id)}
			<li>
				<a href={href(gamePath(game.id))}>
					<Cover game={game.id} />
					<span>{game.title}</span>
				</a>
			</li>
		{/each}
	</ul>
</section>

<style>
	.panel {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 260px) minmax(0, 1fr);
		gap: var(--space-5) var(--space-6);
		align-items: center;
		padding: var(--space-6);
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

	.text,
	ul {
		position: relative;
	}

	.text {
		display: grid;
		gap: var(--space-3);
		justify-items: start;
	}

	h2,
	p {
		margin: 0;
		color: inherit;
	}

	ul {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: var(--space-4);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		margin: 0;
	}

	li a {
		display: grid;
		gap: var(--space-2);
		padding: var(--space-2);
		border-radius: var(--radius);
		background: var(--surface);
		color: var(--ink);
		font-family: var(--font-head);
		font-weight: 700;
		line-height: var(--leading-tight);
		text-align: center;
		text-decoration: none;
		transform: rotate(-3deg);
		transition: transform var(--dur-play) var(--spring);
	}

	li:nth-child(even) a {
		transform: translateY(6px) rotate(2.5deg);
	}

	li a:is(:hover, :focus-visible) {
		transform: translateY(calc(-4px * var(--move)));
	}

	a:focus-visible {
		outline-color: var(--on-strong);
	}

	@media (max-width: 1199px) {
		.panel {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	@media (max-width: 639px) {
		.panel {
			padding: var(--space-5) var(--space-4) var(--space-6);
		}

		ul {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
</style>
