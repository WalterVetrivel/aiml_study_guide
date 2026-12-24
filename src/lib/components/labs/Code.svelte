<script lang="ts">
	/**
	 * One part of a lab program. Put a python code fence inside it. The code
	 * scrolls sideways on small screens, so its region takes keyboard focus.
	 */
	import type { Snippet } from 'svelte';
	import CodeWindow from '#lib/components/content/CodeWindow.svelte';

	let { children }: { children: Snippet } = $props();
	let region: HTMLElement | undefined = $state();
</script>

<CodeWindow text={() => region?.querySelector('pre')?.textContent ?? ''}>
	{#snippet title()}Python{/snippet}
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div class="scroll" role="region" aria-label="Python code" tabindex="0" bind:this={region}>
		{@render children()}
	</div>
</CodeWindow>

<style>
	.scroll {
		overflow-x: auto;
	}

	.scroll:focus-visible {
		outline-color: var(--terminal-ink);
		outline-offset: -3px;
	}

	.scroll :global(pre) {
		width: max-content;
		min-width: 100%;
		border: 0;
		border-radius: 0;
		overflow: visible;
	}
</style>
