<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import { KeyRound } from '@lucide/svelte';
	import { bag } from '#lib/components/mascot/bag';
	import Wanderer from '#lib/components/mascot/Wanderer.svelte';
	import { settings } from '#lib/stores/settings.svelte';

	let { children }: { children: Snippet } = $props();
	let ticks = $state<'drawn' | 'waiting' | 'drawing'>('drawn');

	let points: HTMLElement;
	const next = bag(() => [...points.querySelectorAll('ul > li')]);

	/** A copy of one of the points, for the bubble of the mascot */
	function point() {
		const words = document.createDocumentFragment();
		for (const node of next()?.childNodes ?? []) words.append(node.cloneNode(true));
		for (const el of words.querySelectorAll('[id]')) el.removeAttribute('id');
		return words.childNodes.length ? words : undefined;
	}

	/** Draws the ticks when the reader gets to the list */
	const drawInView: Attachment = (card) => {
		if (settings.reduceMotion) return;
		ticks = 'waiting';
		const seen = new IntersectionObserver(
			([entry]) => {
				if (!entry.isIntersecting) return;
				ticks = 'drawing';
				seen.disconnect();
				setTimeout(() => (ticks = 'drawn'), 1200);
			},
			{ rootMargin: '0px 0px -12% 0px' }
		);
		seen.observe(card);
		return () => seen.disconnect();
	};
</script>

<section class="keypoints" aria-labelledby="key-points" data-bounds>
	<div class="head">
		<h2 id="key-points" data-toc-group="revise" data-toc-label="Key points">
			<KeyRound size={24} aria-hidden="true" /> Key points
		</h2>
		<div class="path"><Wanderer say={point} first={9} gap={[16, 28]} home={0.2} /></div>
	</div>
	<div
		bind:this={points}
		class="points card"
		class:waiting={ticks === 'waiting'}
		class:drawing={ticks === 'drawing'}
		{@attach drawInView}
	>
		{@render children()}
	</div>
</section>

<style>
	.keypoints {
		margin-top: var(--space-7);
	}

	/* The mascot wanders in line with the heading, on the edge of the card */
	.head {
		display: flex;
		align-items: flex-end;
		gap: var(--space-5);
	}

	.path {
		--mascot: 52px;
		flex: 1;
		min-width: 0;
		margin-bottom: -4px;
	}

	h2 {
		display: flex;
		align-items: center;
		gap: 10px;
		flex: none;
		margin: 0 0 var(--space-3);
	}

	h2 :global(svg) {
		color: var(--second-ink);
	}

	.points {
		padding: 10px 22px;
		background: var(--note);
	}

	.points :global(h3) {
		margin: 0;
		padding: var(--space-4) 0 var(--space-1);
		border-top: 1px solid color-mix(in srgb, var(--ink) 12%, transparent);
	}

	.points :global(li:hover) {
		transform: translateX(calc(4px * var(--move)));
	}

	.points :global(li:hover::before) {
		transform: scale(calc(1 + 0.14 * var(--move)));
	}

	.points > :global(.table-scroll) {
		margin: var(--space-3) 0;
	}

	@media (max-width: 639px) {
		.points {
			padding-inline: var(--space-4);
		}
	}
</style>
