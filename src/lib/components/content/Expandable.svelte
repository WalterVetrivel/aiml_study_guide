<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Plus, Minus } from '@lucide/svelte';

	interface Props {
		title: string;
		open?: boolean;
		children: Snippet;
	}

	let { title, open = $bindable(false), children }: Props = $props();
	const id = $props.id();
</script>

<div class="expandable" class:open>
	<button
		type="button"
		aria-expanded={open}
		aria-controls={`${id}-panel`}
		onclick={() => (open = !open)}
	>
		{#if open}<Minus size={18} aria-hidden="true" />{:else}<Plus
				size={18}
				aria-hidden="true"
			/>{/if}
		<span>{title}</span>
	</button>
	<div id={`${id}-panel`} class="panel" hidden={!open}>
		{@render children()}
	</div>
</div>

<style>
	.expandable {
		border: var(--border);
		background: var(--surface);
	}

	button {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		width: 100%;
		min-height: 44px;
		padding: var(--space-2) var(--space-4);
		border: 0;
		background: none;
		color: var(--ink);
		font: inherit;
		font-weight: 700;
		text-align: left;
		cursor: pointer;
	}

	button:hover,
	.open button {
		background: var(--surface-muted);
	}

	.open button {
		border-bottom: var(--border);
	}

	.panel {
		padding: var(--space-4);
	}

	.panel > :global(* + *) {
		margin-top: var(--space-3);
	}
</style>
