<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		/** The formula read aloud in plain English */
		reading: string;
		/** Optional label, for example "A* evaluation function" */
		label?: string;
		children: Snippet;
	}

	let { reading, label, children }: Props = $props();
</script>

<figure class="formula">
	{#if label}<figcaption class="label">{label}</figcaption>{/if}
	<div class="math">{@render children()}</div>
	<p class="reading"><span class="tag">Read as</span> {reading}</p>
</figure>

<style>
	.formula {
		margin: 0;
		border: var(--border);
		background: var(--surface);
	}

	.label {
		padding: var(--space-1) var(--space-4);
		border-bottom: var(--border);
		font-weight: 800;
		background: var(--surface-muted);
	}

	.math {
		padding: var(--space-2) var(--space-4);
		overflow-x: auto;
	}

	.reading {
		display: flex;
		gap: var(--space-2);
		align-items: baseline;
		padding: var(--space-2) var(--space-4);
		border-top: var(--border-small);
		border-top-style: dashed;
	}
</style>
