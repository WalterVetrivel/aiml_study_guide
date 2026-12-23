<script lang="ts">
	import type { Snippet } from 'svelte';
	import { KeyRound } from '@lucide/svelte';

	let { children }: { children: Snippet } = $props();
</script>

<section class="keypoints" aria-labelledby="key-points">
	<h2 id="key-points" data-toc-group="revise" data-toc-label="Key points">
		<KeyRound size={24} aria-hidden="true" /> Key points
	</h2>
	<div class="body">{@render children()}</div>
</section>

<style>
	.keypoints {
		margin-top: var(--space-7);
		padding: var(--space-4) var(--space-5) var(--space-5);
		border: var(--border);
		border-radius: var(--radius);
		background: var(--note);
		box-shadow: var(--shadow-card);
	}

	h2 {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		margin: 0 0 var(--space-3);
	}

	h2 :global(svg),
	.body :global(li::marker) {
		color: var(--first-ink);
	}

	.body :global(h3) {
		margin-bottom: var(--space-2);
	}

	.body :global(ul) {
		margin: 0;
		padding-left: var(--space-5);
		display: grid;
		gap: var(--space-2);
	}
</style>
