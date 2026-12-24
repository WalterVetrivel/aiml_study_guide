<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import { KeyRound } from '@lucide/svelte';
	import { settings } from '#lib/stores/settings.svelte';

	let { children }: { children: Snippet } = $props();
	let ticks = $state<'drawn' | 'waiting' | 'drawing'>('drawn');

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

<section class="keypoints" aria-labelledby="key-points">
	<h2 id="key-points" data-toc-group="revise" data-toc-label="Key points">
		<KeyRound size={24} aria-hidden="true" /> Key points
	</h2>
	<div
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

	h2 {
		display: flex;
		align-items: center;
		gap: 10px;
		margin: 0 0 var(--space-4);
	}

	h2 :global(svg) {
		color: var(--second-ink);
	}

	.points {
		padding: 10px 22px;
		border-color: transparent;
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
