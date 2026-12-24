<script lang="ts">
	/** What a part of a lab program prints (a text code fence) or draws (an image) */
	import type { Snippet } from 'svelte';
	import { SquareTerminal } from '@lucide/svelte';

	interface Props {
		title?: string;
		/** A plot, imported from the page's folder */
		src?: string;
		/** Describes the plot */
		alt?: string;
		width?: number;
		height?: number;
		children?: Snippet;
	}

	let { title, src, alt = '', width, height, children }: Props = $props();
	const label = $derived(title ? `Output: ${title}` : 'Output');
</script>

<div class="window">
	<p class="bar"><SquareTerminal size={16} aria-hidden="true" /> {label}</p>
	{#if src}
		<img {src} {alt} {width} {height} loading="lazy" />
	{:else}
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<div class="scroll" role="region" aria-label={label} tabindex="0">
			{@render children?.()}
		</div>
	{/if}
</div>

<style>
	.window {
		overflow: hidden;
		border: var(--border-card);
		border-radius: var(--radius);
		background: var(--surface);
	}

	.bar {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		padding: var(--space-1) var(--space-4);
		border-bottom: var(--border);
		background: var(--accent);
		font-size: var(--text-small);
		font-weight: 600;
	}

	.bar :global(svg) {
		flex: none;
	}

	/* The plots have a white background in both themes */
	img {
		display: block;
		width: 100%;
		max-width: 560px;
		height: auto;
		margin-inline: auto;
	}

	.scroll {
		overflow-x: auto;
	}

	.scroll:focus-visible {
		outline-offset: -3px;
	}

	.scroll :global(pre) {
		width: max-content;
		min-width: 100%;
		margin: 0;
		padding: var(--space-3) var(--space-4);
		border: 0;
		background: none;
		color: var(--ink);
		line-height: 1.5;
		overflow: visible;
	}
</style>
