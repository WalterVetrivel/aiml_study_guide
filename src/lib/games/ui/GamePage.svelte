<script lang="ts">
	import SavedNote from '#lib/components/student/SavedNote.svelte';
	/**
	 * The page of a game. It lists the levels, and ?level=2 in the address opens one.
	 * The built page always has the list, because only the browser knows what is open.
	 */
	import { untrack, type Snippet } from 'svelte';
	import { ArrowRight, FileText, Lock, Play } from '@lucide/svelte';
	import { page } from '$app/state';
	import { SITE_NAME, topicById, topicPath } from '#lib/data/nav';
	import { href } from '#lib/paths';
	import { progress } from '#lib/stores/games.svelte';
	import Badge from '../art/Badge.svelte';
	import Cover from '../art/Cover.svelte';
	import { gameById, gamePath, type GameId } from '../games';
	import HowToPlay from './HowToPlay.svelte';
	import Stars from './Stars.svelte';
	import StarTotal from './StarTotal.svelte';

	interface Props {
		game: GameId;
		intro: string;
		/** What each level practises */
		lessons: string[];
		play: Snippet<[number]>;
	}

	let { game, intro, lessons, play }: Props = $props();
	const info = $derived(gameById(game));
	const names = $derived(info.levels ?? []);
	const topics = $derived(
		info.topics.map((id) => topicById(id)).filter((topic) => topic !== undefined)
	);
	const asked = $derived(progress.ready ? Number(page.url.searchParams.get('level')) : 0);
	const exists = $derived(!!names[asked - 1]);
	const next = $derived(progress.next(game) ?? 1);
	const to = (level: number) => `${href(gamePath(game))}?level=${level}`;

	const level = $derived(exists && progress.isOpen(game, asked) ? asked : 0);

	// Continue on the Games page opens this level
	$effect(() => {
		const now = level;
		if (now) untrack(() => progress.opened(game, now));
	});
</script>

<svelte:head>
	<title>{level ? `Level ${level} | ` : ''}{info.title} | {SITE_NAME}</title>
	<meta name="description" content={info.summary} />
</svelte:head>

{#if level}
	<div class="level">
		{#key level}{@render play(level)}{/key}
	</div>
{:else}
	<div class="page">
		<header>
			<div class="cover"><Cover {game} /></div>
			<div class="about">
				<h1>{info.title}</h1>
				<p class="lead">{intro}</p>
				<StarTotal {game} />
				<HowToPlay {game} />
			</div>
		</header>
		{#if exists}
			<p class="locked" role="status">
				Level {asked} is locked. Win level {next} first.
			</p>
		{/if}
		<ol>
			{#each names as name, i (name)}
				{@const open = progress.isOpen(game, i + 1)}
				<li class={['card', { open }]}>
					<span class="number" aria-hidden="true">{i + 1}</span>
					<div class="text">
						<h2><span class="visually-hidden">Level {i + 1}: </span>{name}</h2>
						<p>{lessons[i]}</p>
					</div>
					<Stars count={progress.stars(game, i + 1)} />
					{#if open}
						<a
							class={['btn', { primary: i + 1 === next }]}
							href={to(i + 1)}
							aria-label={`Play level ${i + 1}`}
							data-sveltekit-noscroll
						>
							<Play size={18} aria-hidden="true" /> Play
						</a>
					{:else}
						<span class="lock">
							<Lock size={18} aria-hidden="true" />
							<span>Win level {i} first</span>
						</span>
					{/if}
				</li>
			{/each}
		</ol>
		<p class="badge">
			<span class="medal"><Badge {game} earned={progress.hasBadge(game)} /></span>
			<span>
				{progress.hasBadge(game)
					? 'You earned this badge:'
					: 'Win the last level to earn the badge:'}
				<strong>{info.badge}</strong>.
			</span>
		</p>
		<div class="topics">
			<h2>Topics in this game</h2>
			<ul>
				{#each topics as topic (topic.id)}
					<li>
						<a href={href(topicPath(topic))}>
							<FileText size={16} aria-hidden="true" />
							{topic.title}
						</a>
					</li>
				{/each}
			</ul>
		</div>
		<p class="note">
			<SavedNote />
			<a href={href('/games')}>All games <ArrowRight size={14} aria-hidden="true" /></a>
		</p>
	</div>
{/if}

<style>
	.page {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-4);
		padding: var(--space-4) 0 var(--space-6);
	}
	.level {
		padding-bottom: var(--space-6);
	}
	h1,
	h2,
	p {
		margin: 0;
	}
	header {
		display: grid;
		grid-template-columns: 320px minmax(0, 1fr);
		gap: var(--space-4) var(--space-5);
		align-items: center;
	}
	.about {
		display: grid;
		gap: var(--space-3);
		justify-items: start;
	}
	.topics {
		display: grid;
		gap: var(--space-2);
	}
	.topics ul {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2) var(--space-4);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.topics li {
		margin: 0;
	}
	.topics a {
		display: inline-flex;
		gap: var(--space-1);
		align-items: center;
		min-height: 24px;
	}
	.lead {
		max-width: var(--measure);
	}
	h2 {
		font-size: var(--text-sub);
	}
	ol {
		display: grid;
		gap: var(--space-3);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	ol li {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) auto 176px;
		gap: var(--space-3) var(--space-4);
		align-items: center;
		margin: 0;
		padding: var(--space-3) var(--space-4);
	}
	.number {
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		border-radius: var(--radius);
		background: var(--surface-muted);
		font-family: var(--font-head);
		font-size: var(--text-sub);
		font-weight: 700;
	}
	.open .number {
		background: var(--second-tint);
	}
	li p,
	.note,
	.lock {
		color: var(--ink-muted);
	}
	li .btn {
		justify-content: center;
	}
	.lock {
		display: flex;
		gap: var(--space-2);
		align-items: center;
		justify-content: center;
		min-height: 44px;
		font-size: var(--text-small);
	}
	.locked {
		padding: var(--space-3) var(--space-4);
		border-radius: var(--radius);
		background: var(--note);
	}
	.badge {
		display: flex;
		gap: var(--space-3);
		align-items: center;
	}
	.medal {
		flex: none;
		width: 56px;
	}
	.note {
		font-size: var(--text-small);
	}
	.note a {
		display: inline-flex;
		gap: var(--space-1);
		align-items: center;
	}

	@media (max-width: 699px) {
		header {
			grid-template-columns: minmax(0, 1fr);
		}
		ol li {
			grid-template-columns: auto minmax(0, 1fr);
		}
		li > :global(svg) {
			justify-self: start;
		}
		li > :global(svg),
		li .btn,
		.lock {
			grid-row: 2;
		}
		li > :global(svg) {
			grid-column: 1 / -1;
		}
		li .btn,
		.lock {
			grid-column: 1 / -1;
			justify-self: end;
		}
	}
</style>
