<script lang="ts">
	import type { Snippet } from 'svelte';
	import { ChevronRight } from '@lucide/svelte';

	interface Props {
		title: string;
		open?: boolean;
		children: Snippet;
	}

	let { title, open = $bindable(false), children }: Props = $props();
	const id = $props.id();
</script>

<div class="expandable opens" class:open>
	<button
		type="button"
		aria-expanded={open}
		aria-controls={`${id}-panel`}
		onclick={() => (open = !open)}
	>
		<ChevronRight size={18} aria-hidden="true" />
		<span>{title}</span>
	</button>
	<div id={`${id}-panel`} class="panel" hidden={!open}>
		{@render children()}
	</div>
</div>

<style>
	.expandable {
		border: var(--border-card);
		border-radius: var(--radius);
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
		border-radius: var(--radius);
		background: var(--surface-muted);
		color: var(--ink);
		font: inherit;
		font-weight: 600;
		text-align: left;
		cursor: pointer;
	}

	button:hover {
		background: var(--accent);
	}

	button:focus-visible {
		outline-offset: -3px;
	}

	button :global(svg) {
		flex: none;
		color: var(--accent-ink);
		transition: transform var(--dur-step) var(--ease);
	}

	.open button {
		border-radius: var(--radius) var(--radius) 0 0;
		border-bottom: var(--border);
	}

	.open button :global(svg) {
		transform: rotate(90deg);
	}

	.panel {
		padding: var(--space-4);
	}

	.panel > :global(* + *) {
		margin-top: var(--space-3);
	}
</style>
