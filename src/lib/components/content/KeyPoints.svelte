<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Lightbulb } from '@lucide/svelte';

	let { children }: { children: Snippet } = $props();
</script>

<section class="keypoints" aria-labelledby="key-points">
	<h2 id="key-points" data-toc-group="revise" data-toc-label="Key points">
		<Lightbulb size={24} aria-hidden="true" /> Key points
	</h2>
	<div class="body">{@render children()}</div>
</section>

<style>
	.keypoints {
		margin-top: var(--space-7);
		border: var(--border);
		background: var(--unit-1);
		color: var(--on-block);
		box-shadow: var(--shadow-card);
	}

	h2 {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		margin: 0;
		padding: var(--space-3) var(--space-4);
		border: 0;
		border-bottom: var(--border);
		border-color: var(--on-block);
	}

	.body {
		padding: var(--space-4) var(--space-5);
	}

	.body :global(ul) {
		margin: 0;
		padding-left: var(--space-5);
		display: grid;
		gap: var(--space-2);
	}

	.body :global(li::marker) {
		content: '■  ';
		font-size: 0.8em;
	}
</style>
