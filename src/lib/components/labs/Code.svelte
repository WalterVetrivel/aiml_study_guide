<script lang="ts">
	/**
	 * One part of a lab program. Put a python code fence inside it. The code
	 * scrolls sideways on small screens, so its region takes keyboard focus.
	 */
	import type { Snippet } from 'svelte';
	import { Copy } from '@lucide/svelte';
	import { toasts } from '#lib/components/ui/toast.svelte';

	let { children }: { children: Snippet } = $props();
	let region: HTMLElement | undefined = $state();

	async function copy() {
		await navigator.clipboard.writeText(region?.querySelector('pre')?.textContent ?? '');
		toasts.show('Code copied');
	}
</script>

<div class="window">
	<div class="bar">
		<span>Python</span>
		<button type="button" class="btn quiet" onclick={copy}>
			<Copy size={16} aria-hidden="true" /> Copy
		</button>
	</div>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div class="scroll" role="region" aria-label="Python code" tabindex="0" bind:this={region}>
		{@render children()}
	</div>
</div>

<style>
	.window {
		overflow: hidden;
		border: var(--border);
		border-radius: var(--radius);
		background: var(--terminal);
		box-shadow: var(--shadow-card);
	}

	.bar {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 2px var(--space-1) 2px var(--space-4);
		background: var(--surface-muted);
		font-weight: 600;
	}

	.bar .btn {
		min-height: 36px;
	}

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
