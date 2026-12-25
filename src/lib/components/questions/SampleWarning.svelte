<script lang="ts">
	/**
	 * Shown above every list of sample answers and outlines. In the question bank
	 * its first line stays below the top bar while the page scrolls, so the parent
	 * must be a flex column and not a grid.
	 */
	import { TriangleAlert } from '@lucide/svelte';

	let { sticky = false }: { sticky?: boolean } = $props();

	/** The line can wrap on a phone. What stays on screen below it needs its height. */
	let height = $state(0);
	$effect(() => {
		if (!sticky || !height) return;
		const root = document.documentElement;
		root.style.setProperty('--warning-height', `${height}px`);
		return () => root.style.removeProperty('--warning-height');
	});
</script>

<p class="strip" class:sticky bind:offsetHeight={height}>
	<TriangleAlert size={18} aria-hidden="true" />
	<span>
		<strong>Warning:</strong> samples only. Cross-check them with your notes and textbooks.
	</span>
</p>
<div class="more">
	<ul>
		<li>
			A Part A question has a <strong>sample answer</strong>. It is one possible way to answer, not
			an official answer.
		</li>
		<li>
			A Part B question has only a <strong>sample outline</strong>. It is a plan, not a full answer.
		</li>
		<li>
			<strong>Read the actual question carefully, and answer what it asks.</strong> The question in your
			exam can be different from the one here.
		</li>
		<li>
			<strong>Do not memorise blindly.</strong> First check with your class notes and the prescribed textbooks.
			Then write in your own words.
		</li>
	</ul>
</div>

<style>
	.strip,
	.more {
		border: var(--border-card);
		border-radius: var(--radius);
		background: var(--incorrect-tint);
	}

	.strip {
		display: flex;
		gap: var(--space-2);
		align-items: center;
		padding: var(--space-2) var(--space-4);
	}

	.strip :global(svg) {
		flex: none;
		color: var(--incorrect);
	}

	.strip strong {
		color: var(--incorrect);
	}

	.sticky {
		position: sticky;
		top: calc(var(--topbar-height) + var(--space-2));
		z-index: 5;
	}

	/* Hides the questions that scroll past in the gap below the top bar */
	.sticky::before {
		content: '';
		position: absolute;
		inset: calc(-1 * var(--space-2)) -4px auto;
		height: var(--space-2);
		background: var(--paper);
	}

	/* Cards have a border in high contrast, which must stay in view */
	@media (forced-colors: active) {
		.sticky::before {
			translate: 0 -1px;
		}
	}

	/* Links and the keyboard must not leave their target behind the strip */
	:global(html:has(.strip.sticky)) {
		scroll-padding-top: calc(
			var(--topbar-height) + var(--warning-height, 44px) + var(--bar-height, 0px) + var(--space-5)
		);
	}

	.more {
		padding: var(--space-3) var(--space-4);
	}

	ul {
		margin: 0;
		padding-left: var(--space-5);
	}

	li + li {
		margin-top: var(--space-1);
	}

	@media (max-width: 639px) {
		.strip {
			padding-inline: var(--space-3);
			font-size: var(--text-small);
		}
	}
</style>
