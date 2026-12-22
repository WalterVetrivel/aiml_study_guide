<script lang="ts">
	import type { Snippet } from 'svelte';
	import { X } from '@lucide/svelte';

	interface Props {
		open: boolean;
		title: string;
		/** Optional illustration shown on an inset panel */
		illustration?: Snippet;
		children: Snippet;
	}

	let { open = $bindable(false), title, illustration, children }: Props = $props();
	let dialog: HTMLDialogElement | undefined = $state();
	const uid = $props.id();

	$effect(() => {
		if (!dialog) return;
		if (open && !dialog.open) dialog.showModal();
		if (!open && dialog.open) dialog.close();
	});
</script>

<dialog
	bind:this={dialog}
	class="modal"
	aria-labelledby={`${uid}-title`}
	onclose={() => (open = false)}
>
	<div class="head">
		<h2 id={`${uid}-title`}>{title}</h2>
		<button type="button" class="btn icon-only" aria-label="Close" onclick={() => (open = false)}>
			<X size={20} aria-hidden="true" />
		</button>
	</div>
	{#if illustration}
		<div class="illustration">{@render illustration()}</div>
	{/if}
	<div class="body">{@render children()}</div>
</dialog>

<style>
	.modal {
		width: min(640px, calc(100vw - 32px));
		max-height: calc(100dvh - 64px);
		padding: 0;
		border: var(--border);
		border-radius: var(--radius);
		background: var(--surface);
		color: var(--ink);
		box-shadow: var(--shadow-overlay);
	}

	.modal[open] {
		animation: modal-in var(--dur-tip) var(--ease);
	}

	.modal::backdrop {
		background: rgb(0 0 0 / 0.5);
	}

	.head {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: var(--space-4);
		padding: var(--space-3) var(--space-4);
		border-bottom: var(--border);
		background: var(--surface-muted);
	}

	.head h2 {
		margin: 0;
		font-size: var(--text-sub);
	}

	.head .btn {
		min-height: 40px;
	}

	.illustration {
		margin: var(--space-4);
		padding: var(--space-4);
		border: var(--border);
		border-radius: var(--radius);
		background: var(--surface-muted);
		display: grid;
		place-items: center;
	}

	.body {
		padding: var(--space-4);
	}

	.body > :global(* + *) {
		margin-top: var(--space-3);
	}

	.body :global(ol) {
		list-style: none;
		counter-reset: step;
		padding: 0;
		display: grid;
		gap: var(--space-2);
	}

	.body :global(ol > li) {
		counter-increment: step;
		display: grid;
		grid-template-columns: 32px 1fr;
		gap: var(--space-3);
		align-items: start;
	}

	.body :global(ol > li::before) {
		content: counter(step);
		display: grid;
		place-items: center;
		width: 32px;
		height: 32px;
		border-radius: var(--radius);
		background: var(--accent);
		font-weight: 600;
	}

	@keyframes modal-in {
		from {
			opacity: 0;
		}
	}
</style>
