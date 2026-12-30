<script lang="ts">
	/**
	 * The screen of a level: the title, what runs out, the picture, the last message
	 * and the controls. On a wide screen the controls are beside the picture.
	 */
	import { onMount, type Snippet } from 'svelte';
	import { List, Volume2, VolumeX } from '@lucide/svelte';
	import { href } from '#lib/paths';
	import { progress } from '#lib/stores/games.svelte';
	import { gameById, gamePath, type GameId } from '../games';
	import HowToPlay from './HowToPlay.svelte';

	interface Props {
		game: GameId;
		level: number;
		/** The part of the level that is on. When it changes, the picture comes back into view. */
		view: string;
		meters: Snippet;
		scene: Snippet;
		/** The last thing that happened. Screen readers read it aloud. */
		message: string;
		children: Snippet;
	}

	let { game, level, view, meters, scene, message, children }: Props = $props();
	const info = $derived(gameById(game));
	let frame: HTMLElement;
	let heading: HTMLElement;

	onMount(() => heading.focus({ preventScroll: true }));
	$effect(() => {
		void view;
		// After the page has put its own scroll position back
		const wait = requestAnimationFrame(() =>
			frame.scrollIntoView({ block: 'start', behavior: 'instant' })
		);
		return () => cancelAnimationFrame(wait);
	});
</script>

<section class="frame" bind:this={frame} aria-labelledby="level-title">
	<header>
		<h1 id="level-title" tabindex="-1" bind:this={heading}>
			<span class="game">{info.title}</span>
			<span class="level">Level {level}: {info.levels?.[level - 1]}</span>
		</h1>
		<HowToPlay {game} small />
		<button
			type="button"
			class="btn icon-only quiet"
			aria-label="Sound"
			aria-pressed={progress.sound}
			onclick={() => progress.toggleSound()}
		>
			{#if progress.sound}<Volume2 size={20} aria-hidden="true" />{:else}<VolumeX
					size={20}
					aria-hidden="true"
				/>{/if}
		</button>
		<a class="btn quiet" href={href(gamePath(game))} data-sveltekit-noscroll>
			<List size={20} aria-hidden="true" /> <span class="levels">Levels</span>
		</a>
	</header>
	<div class="picture">
		<div class="meters">{@render meters()}</div>
		{@render scene()}
		<p class="message" role="status">{message}</p>
	</div>
	<div class="controls">{@render children()}</div>
</section>

<style>
	.frame {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-3);
		padding: var(--space-3);
		/* Just below the top bar. The page itself already leaves --space-5 there. */
		scroll-margin-top: calc(var(--space-2) - var(--space-5));
		border: var(--border-card);
		border-radius: var(--radius);
		background: var(--surface);
	}
	header {
		display: flex;
		gap: var(--space-1);
		align-items: center;
	}
	h1 {
		flex: 1;
		min-width: 0;
		margin: 0;
		font-size: var(--text-sub);
		line-height: var(--leading-tight);
	}
	h1:focus {
		outline: none;
	}
	h1 span {
		display: block;
	}
	.level {
		color: var(--ink-muted);
		font-family: var(--font-sans);
		font-size: var(--text-small);
		font-weight: 500;
	}
	.picture,
	.controls {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-3);
		align-content: start;
	}
	.meters {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--space-4);
	}
	.message {
		min-height: 1.6em;
		margin: 0;
	}

	/* On a phone, the title needs the room */
	@media (max-width: 479px) {
		header .btn {
			padding: var(--space-2);
		}
		.levels {
			position: absolute;
			overflow: hidden;
			width: 1px;
			height: 1px;
			clip-path: inset(50%);
		}
		a.btn {
			position: relative;
			justify-content: center;
			min-width: 44px;
		}
	}

	@media (min-width: 900px) {
		.frame {
			grid-template-columns: minmax(0, 3fr) minmax(320px, 2fr);
			gap: var(--space-4) var(--space-5);
			padding: var(--space-4) var(--space-5) var(--space-5);
		}
		header {
			grid-column: 1 / -1;
		}
		h1 {
			font-size: var(--text-section);
		}
		.level {
			font-size: var(--text-body);
		}
	}
</style>
