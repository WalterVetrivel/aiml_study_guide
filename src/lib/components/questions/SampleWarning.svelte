<script lang="ts">
	/**
	 * Shown above every list of sample answers and outlines. In the question bank
	 * its first line stays below the top bar while the page scrolls, so the parent
	 * must be a flex column and not a grid.
	 */
	import { TriangleAlert } from '@lucide/svelte';

	let { sticky = false }: { sticky?: boolean } = $props();
</script>

<p class="strip" class:sticky>
	<TriangleAlert size={18} aria-hidden="true" />
	<span>
		<strong>Warning:</strong> samples only. Cross-check them with your notes and textbooks.
	</span>
</p>
<div class="more">
	<ul>
		<li>
			A two-mark question has a <strong>sample answer</strong>. It is one possible way to answer,
			not an official answer.
		</li>
		<li>
			A 16-mark question has only a <strong>sample outline</strong>. It is a plan, not a full
			answer.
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
		border: var(--border);
		border-color: var(--incorrect);
		background: var(--incorrect-tint);
	}

	.strip {
		display: flex;
		gap: var(--space-2);
		align-items: center;
		padding: var(--space-2) var(--space-4);
		border-radius: var(--radius) var(--radius) 0 0;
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
		top: var(--topbar-height);
		z-index: 5;
	}

	/* Links and the keyboard must not leave their target behind the strip */
	:global(html:has(.strip.sticky)) {
		scroll-padding-top: calc(var(--topbar-height) + 80px);
	}

	/* One box with the strip, whatever gap the page puts between its parts */
	.more {
		margin-top: calc(-1 * var(--warning-gap, var(--space-4)));
		padding: var(--space-3) var(--space-4);
		border-top: 0;
		border-radius: 0 0 var(--radius) var(--radius);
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
