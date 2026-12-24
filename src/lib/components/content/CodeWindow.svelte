<script lang="ts">
	/**
	 * A terminal window around code: its name, three dots that light up under the
	 * pointer, and a button that copies the code.
	 */
	import type { Snippet } from 'svelte';
	import { Check, Copy } from '@lucide/svelte';
	import { toasts } from '#lib/components/ui/toast.svelte';

	interface Props {
		title: Snippet;
		/** What the button copies */
		text: () => string;
		children: Snippet;
	}

	let { title, text, children }: Props = $props();
	let copied = $state(false);
	let timer: ReturnType<typeof setTimeout>;

	async function copy() {
		await navigator.clipboard.writeText(text());
		toasts.show('Code copied');
		copied = true;
		clearTimeout(timer);
		timer = setTimeout(() => (copied = false), 2000);
	}
</script>

<div class="window">
	<div class="bar">
		<span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>
		<div class="title">{@render title()}</div>
		<button type="button" onclick={copy}>
			{#if copied}<Check size={16} strokeWidth={3} aria-hidden="true" /> Copied{:else}<Copy
					size={16}
					aria-hidden="true"
				/> Copy{/if}
		</button>
	</div>
	{@render children()}
</div>

<style>
	.window {
		overflow: hidden;
		border-radius: var(--radius-card);
		background: var(--terminal);
		color: var(--terminal-ink);
		box-shadow: var(--shadow-card);
	}

	.bar {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		padding: var(--space-1) var(--space-2) var(--space-1) var(--space-4);
		background: var(--terminal-bar);
	}

	.dots {
		display: flex;
		gap: 7px;
	}

	.dots i {
		width: 11px;
		height: 11px;
		border-radius: 50%;
		background: var(--terminal-muted);
		opacity: 0.45;
		transition:
			background-color var(--dur-step) var(--ease),
			opacity var(--dur-step) var(--ease);
	}

	.window:hover .dots i {
		opacity: 1;
	}

	.window:hover .dots i:nth-child(1) {
		background: var(--dot-1);
	}

	.window:hover .dots i:nth-child(2) {
		background: var(--dot-2);
		transition-delay: 50ms;
	}

	.window:hover .dots i:nth-child(3) {
		background: var(--dot-3);
		transition-delay: 100ms;
	}

	.title {
		flex: 1;
		min-width: 0;
		font-weight: 600;
	}

	button {
		display: inline-flex;
		flex: none;
		align-items: center;
		gap: var(--space-2);
		min-height: 36px;
		padding: 0 var(--space-3);
		border: 0;
		border-radius: var(--radius);
		background: none;
		color: inherit;
		font: inherit;
		font-size: var(--text-small);
		font-weight: 500;
		cursor: pointer;
		transition:
			background-color var(--dur-hover) var(--ease),
			transform var(--dur-press) var(--ease);
	}

	button:hover {
		background: var(--terminal-hover);
	}

	button:hover :global(.lucide-copy) {
		transform: scale(calc(1 + 0.22 * var(--move)));
	}

	button:active {
		transform: scale(calc(1 - 0.04 * var(--move)));
	}

	button:focus-visible {
		outline-color: var(--terminal-ink);
		outline-offset: -3px;
	}

	button :global(.lucide-check) {
		animation: tick-in 300ms var(--spring);
	}

	@keyframes tick-in {
		from {
			transform: scale(0);
		}
	}

	@media print {
		button,
		.dots {
			display: none;
		}
	}
</style>
