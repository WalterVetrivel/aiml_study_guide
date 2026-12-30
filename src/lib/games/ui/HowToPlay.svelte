<script lang="ts">
	/**
	 * A button that opens the rules of a game, one page at a time: the steps, how a level is won and
	 * lost, and the stars. The words and pictures are in guide.ts of each game.
	 */
	import { ArrowLeft, ArrowRight, Check, CircleQuestionMark, Play, Star, X } from '@lucide/svelte';
	import Badge from '../art/Badge.svelte';
	import { gameById, type GameId } from '../games';
	import { guides, type Rule } from '../guides';

	/** In a level there is only room for the icon */
	let { game, small = false }: { game: GameId; small?: boolean } = $props();
	const uid = $props.id();
	const info = $derived(gameById(game));
	const { steps, win, lose, stars, Picture } = $derived(guides[game]);
	const titles = $derived([...steps.map(({ title }) => title), 'Win or lose', 'Stars']);

	let dialog: HTMLDialogElement;
	let body: HTMLElement;
	let now = $state(0);
	const last = $derived(now === titles.length - 1);

	function open() {
		now = 0;
		dialog.showModal();
	}

	function go(to: number) {
		if (to < 0 || to >= titles.length) return;
		now = to;
		body.scrollTop = 0;
	}

	function onkeydown(event: KeyboardEvent) {
		if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
		const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
		if (!by) return;
		event.preventDefault();
		go(now + by);
	}
</script>

{#snippet rules(list: Rule[])}
	{#each list as { levels, text } (text)}
		<li>
			{#if levels}<strong>{levels}:</strong>{/if}
			{text}
		</li>
	{/each}
{/snippet}

{#snippet star()}
	<span class="star"><Star size={26} aria-hidden="true" /></span>
{/snippet}

<button
	type="button"
	class={['btn', { 'icon-only': small, quiet: small }]}
	aria-label={small ? 'How to play' : undefined}
	aria-haspopup="dialog"
	onclick={open}
>
	<CircleQuestionMark size={20} aria-hidden="true" />
	{#if !small}How to play{/if}
</button>

<!-- A click on the dialog itself is a click outside its content. Escape closes it too. -->
<dialog
	bind:this={dialog}
	aria-labelledby={`${uid}-title`}
	onclick={(event) => event.target === dialog && dialog.close()}
	{onkeydown}
>
	<div class="box">
		<header>
			<h2 id={`${uid}-title`}>How to play {info.title}</h2>
			<button
				type="button"
				class="btn icon-only quiet"
				aria-label="Close"
				onclick={() => dialog.close()}
			>
				<X size={20} aria-hidden="true" />
			</button>
		</header>

		<!-- All pages lie on top of each other, so the box is as high as the longest one and does not jump -->
		<div class="pages" bind:this={body}>
			{#each steps as { title, levels, lines }, i (title)}
				<section class={['step', { on: now === i }]} aria-labelledby={`${uid}-${i}`}>
					<div class="picture"><Picture scene={i} /></div>
					<div class="words">
						<h3 id={`${uid}-${i}`}>{title}</h3>
						{#if levels}<p class="levels">{levels}</p>{/if}
						<ul>
							{#each lines as line (line)}<li>{line}</li>{/each}
						</ul>
					</div>
				</section>
			{/each}
			<section class={['ends', { on: now === steps.length }]} aria-label="Win or lose">
				<div class="end win">
					<div class="picture"><Picture scene="win" /></div>
					<h3><Check size={22} aria-hidden="true" /> You win when</h3>
					<ul>{@render rules(win)}</ul>
				</div>
				<div class="end lose">
					<div class="picture"><Picture scene="lose" /></div>
					<h3><X size={22} aria-hidden="true" /> You lose when</h3>
					<ul>{@render rules(lose)}</ul>
				</div>
			</section>
			<section class={['step', { on: last }]} aria-labelledby={`${uid}-stars`}>
				<div class="picture prize"><div class="medal"><Badge {game} earned /></div></div>
				<div class="words">
					<h3 id={`${uid}-stars`}>Stars</h3>
					<ol>
						<li>{@render star()}<span>Win the level. This opens the next one.</span></li>
						{#each stars as list, i (i)}
							<li>
								{@render star()}
								<ul class="plain">{@render rules(list)}</ul>
							</li>
						{/each}
					</ol>
					<p>
						Win the last level to earn the badge
						<strong>{info.badge}</strong>.
					</p>
				</div>
			</section>
		</div>

		<footer>
			<button type="button" class="btn" aria-disabled={now === 0} onclick={() => go(now - 1)}>
				<ArrowLeft size={18} aria-hidden="true" /> Previous
			</button>
			<div class="dots" role="group" aria-label="Pages">
				{#each titles as title, i (title)}
					<button
						type="button"
						aria-label={`Page ${i + 1}: ${title}`}
						aria-current={i === now ? 'step' : undefined}
						onclick={() => go(i)}
					></button>
				{/each}
			</div>
			<span class="count" aria-hidden="true">{now + 1} of {titles.length}</span>
			<!-- One button, so that the keyboard stays on it from page to page -->
			<!-- svelte-ignore a11y_autofocus -->
			<button
				type="button"
				class="btn primary"
				autofocus
				onclick={() => (last ? dialog.close() : go(now + 1))}
			>
				{#if last}<Play size={18} aria-hidden="true" /> Got it{:else}Next <ArrowRight
						size={18}
						aria-hidden="true"
					/>{/if}
			</button>
		</footer>
		<p class="visually-hidden" role="status">
			Page {now + 1} of {titles.length}: {titles[now]}
		</p>
	</div>
</dialog>

<style>
	dialog {
		width: min(880px, calc(100vw - 24px));
		max-width: none;
		max-height: calc(100dvh - 24px);
		padding: 0;
		overflow: hidden;
		overscroll-behavior: contain;
		border: var(--border-card);
		border-radius: var(--radius);
		background: var(--surface);
		color: var(--ink);
		box-shadow: var(--shadow-overlay);
	}
	dialog::backdrop {
		overflow: hidden;
		overscroll-behavior: contain;
	}
	/* The title and the buttons stay in view, and only the page scrolls on a small screen */
	.box {
		display: grid;
		grid-template-rows: auto minmax(0, 1fr) auto;
		max-height: calc(100dvh - 24px);
	}
	header,
	footer {
		display: flex;
		gap: var(--space-2);
		align-items: center;
		justify-content: space-between;
		padding: var(--space-2) var(--space-4);
	}
	header {
		padding-right: var(--space-2);
		background: var(--surface-muted);
	}
	h2,
	h3,
	p,
	ul,
	ol {
		margin: 0;
	}
	h2 {
		font-size: var(--text-sub);
		line-height: var(--leading-tight);
	}
	h3 {
		font-size: var(--text-section);
		line-height: var(--leading-tight);
	}
	.pages {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		padding: var(--space-4);
		overflow-y: auto;
		overscroll-behavior: contain;
	}
	section {
		grid-area: 1 / 1;
		visibility: hidden;
	}
	section.on {
		visibility: visible;
	}
	.on > * {
		animation: page var(--dur-step) var(--ease);
	}
	.step {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		gap: var(--space-5);
		align-items: center;
	}
	.picture {
		overflow: hidden;
		border-radius: var(--radius);
	}
	.picture :global(svg) {
		display: block;
		width: 100%;
		height: auto;
	}
	.prize {
		display: grid;
		place-items: center;
		aspect-ratio: 400 / 250;
		background: var(--second-tint);
	}
	.medal {
		width: 38%;
	}
	.words {
		display: grid;
		gap: var(--space-3);
	}
	.levels {
		justify-self: start;
		padding: 2px var(--space-2);
		border-radius: var(--radius);
		background: var(--second-tint);
		font-size: var(--text-small);
		font-weight: 700;
	}
	ul {
		display: grid;
		gap: var(--space-2);
		padding-left: 1.2em;
	}
	li {
		margin: 0;
	}
	ol,
	.plain {
		display: grid;
		gap: var(--space-3);
		padding: 0;
		list-style: none;
	}
	.plain {
		gap: var(--space-1);
	}
	ol > li {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		gap: var(--space-3);
		align-items: center;
	}
	.ends {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--space-4);
	}
	.end {
		display: grid;
		gap: var(--space-3);
		align-content: start;
		padding: var(--space-3);
		border-radius: var(--radius);
		background: var(--correct-tint);
	}
	.lose {
		background: var(--incorrect-tint);
	}
	.end h3 {
		display: flex;
		gap: var(--space-2);
		align-items: center;
		font-size: var(--text-sub);
	}
	.win h3 > :global(svg) {
		color: var(--correct);
	}
	.lose h3 > :global(svg) {
		color: var(--incorrect);
	}
	footer .btn {
		justify-content: center;
		min-width: 116px;
		white-space: nowrap;
	}
	.star :global(svg) {
		display: block;
		fill: var(--art-lamp);
		stroke: var(--art-samosa-dark);
	}
	.count {
		display: none;
		color: var(--ink-muted);
		font-size: var(--text-small);
		font-variant-numeric: tabular-nums;
	}
	.dots {
		display: flex;
	}
	.dots button {
		display: grid;
		place-items: center;
		width: 24px;
		height: 44px;
		padding: 0;
		border: 0;
		background: none;
		cursor: pointer;
	}
	.dots button::before {
		content: '';
		width: 10px;
		height: 10px;
		border: 2px solid var(--edge);
		border-radius: 50%;
	}
	.dots [aria-current]::before {
		border-color: var(--second-ink);
		background: var(--second-ink);
	}

	@media (max-width: 699px) {
		.step {
			grid-template-columns: minmax(0, 1fr);
			gap: var(--space-3);
			align-content: start;
		}
		.pages {
			padding: var(--space-3);
		}
		.words {
			gap: var(--space-2);
		}
		.ends {
			grid-template-columns: minmax(0, 1fr);
			gap: var(--space-3);
		}
		.end {
			gap: var(--space-2);
		}
		.end .picture :global(svg) {
			height: 110px;
		}
		.prize {
			aspect-ratio: auto;
			height: 140px;
		}
		.medal {
			width: 88px;
		}
		header,
		footer {
			padding-left: var(--space-3);
		}
		footer {
			padding-right: var(--space-3);
		}
		footer .btn {
			min-width: 0;
			padding-inline: var(--space-3);
		}
		/* No room for the dots */
		.dots {
			display: none;
		}
		.count {
			display: block;
		}
	}

	@keyframes page {
		from {
			opacity: 0;
			transform: translateX(calc(14px * var(--move)));
		}
	}
</style>
