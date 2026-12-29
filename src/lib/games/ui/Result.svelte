<script lang="ts">
	/** The end of a level: won or lost, the stars, the reason, and the section that explains it */
	import { ArrowRight, BookOpen, Check, List, Minus, RotateCcw } from '@lucide/svelte';
	import { href } from '#lib/paths';
	import type { StarCount } from '#lib/stores/games.svelte';
	import { gameById, gamePath, type GameId } from '../games';
	import type { Lesson } from '../types';
	import Badge from './../art/Badge.svelte';
	import Stars from './Stars.svelte';

	interface Props {
		game: GameId;
		level: number;
		won: boolean;
		/** Every puzzle was right at the first try */
		puzzles?: boolean;
		/** What the second star is for, in a game whose puzzles are part of the play */
		puzzleGoal?: string;
		/** What the third star is for, such as "Score 19 points", and if it was reached */
		goal: string;
		reached?: boolean;
		reason: string;
		lesson: Lesson;
		/** What the student can change before the next try */
		retry?: string;
		onretry: () => void;
	}

	let {
		game,
		level,
		won,
		puzzles = false,
		puzzleGoal = 'Get every puzzle right the first time',
		goal,
		reached = false,
		reason,
		lesson,
		retry = 'Try again',
		onretry
	}: Props = $props();

	const info = $derived(gameById(game));
	const last = $derived(level === info.levels?.length);
	const stars = $derived([
		{ text: 'Win the level', got: won },
		{ text: puzzleGoal, got: won && puzzles },
		{ text: goal, got: won && reached }
	]);
	const count = $derived(stars.filter((star) => star.got).length as StarCount);
	const focus = (node: HTMLElement) => node.focus({ preventScroll: true });
</script>

<div class="result">
	<div class="top">
		<h2 tabindex="-1" {@attach focus}>{won ? 'You won!' : 'Not this time'}</h2>
		{#if won}<Stars {count} />{/if}
	</div>
	<p>{reason}</p>
	{#if won}
		<ul>
			{#each stars as star (star.text)}
				<li class={{ got: star.got }}>
					{#if star.got}<Check size={18} aria-hidden="true" />{:else}<Minus
							size={18}
							aria-hidden="true"
						/>{/if}
					<span>
						{star.text}<span class="visually-hidden">{star.got ? ': done' : ': not yet'}</span>
					</span>
				</li>
			{/each}
		</ul>
		{#if last}
			<p class="badge">
				<span class="medal"><Badge {game} earned /></span>
				<span>You finished {info.title}. Your badge: <strong>{info.badge}</strong>.</span>
			</p>
		{/if}
	{/if}
	<a class="lesson" href={href(lesson.path)}>
		<BookOpen size={18} aria-hidden="true" /> Read about it: {lesson.title}
	</a>
	<div class="actions">
		{#if won && !last}
			<a
				class="btn primary"
				href={`${href(gamePath(game))}?level=${level + 1}`}
				data-sveltekit-noscroll
			>
				Level {level + 1}
				<ArrowRight size={18} aria-hidden="true" />
			</a>
		{/if}
		<button type="button" class={['btn', { primary: !won }]} onclick={onretry}>
			<RotateCcw size={18} aria-hidden="true" />
			{won ? 'Play again' : retry}
		</button>
		{#if won && last}
			<a class="btn primary" href={href(gamePath(game))} data-sveltekit-noscroll>
				<List size={18} aria-hidden="true" /> All levels
			</a>
		{/if}
	</div>
</div>

<style>
	.result {
		display: grid;
		gap: var(--space-3);
	}
	.top {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2) var(--space-4);
		align-items: center;
		justify-content: space-between;
	}
	h2,
	p,
	ul {
		margin: 0;
	}
	h2:focus:not(:focus-visible) {
		outline: none;
	}
	ul {
		display: grid;
		gap: var(--space-1);
		padding: 0;
		list-style: none;
	}
	li {
		display: flex;
		gap: var(--space-2);
		align-items: center;
		color: var(--ink-muted);
	}
	li.got {
		color: var(--ink);
	}
	li.got > :global(svg) {
		color: var(--correct);
	}
	li > :global(svg),
	.lesson > :global(svg) {
		flex: none;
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
	.lesson {
		display: inline-flex;
		gap: var(--space-2);
		align-items: center;
		justify-self: start;
		min-height: 24px;
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}
	.actions .btn {
		flex: 1;
		justify-content: center;
		white-space: nowrap;
	}
</style>
