<script lang="ts">
	import { X } from '@lucide/svelte';
	import DisplaySettings from './DisplaySettings.svelte';
	import NavTree from './NavTree.svelte';
	import { ui } from '#lib/stores/ui.svelte';

	let dialog: HTMLDialogElement | undefined = $state();

	$effect(() => {
		if (!dialog) return;
		if (ui.drawerOpen && !dialog.open) dialog.showModal();
		if (!ui.drawerOpen && dialog.open) dialog.close();
	});

	const close = () => (ui.drawerOpen = false);
</script>

<aside class="sidebar" class:collapsed={ui.sidebarCollapsed} aria-label="Site">
	<nav aria-label="Pages">
		<NavTree rail={ui.sidebarCollapsed} />
	</nav>
	{#if !ui.sidebarCollapsed}
		<p class="credits">Built for students. Always check your textbooks and class notes.</p>
	{/if}
</aside>

<dialog class="drawer" bind:this={dialog} onclose={close} aria-label="Navigation">
	<div class="drawer-head">
		<strong>Menu</strong>
		<button type="button" class="btn icon-only" aria-label="Close navigation" onclick={close}>
			<X size={20} aria-hidden="true" />
		</button>
	</div>
	<div class="display"><DisplaySettings inMenu /></div>
	<nav aria-label="Pages">
		<NavTree onnavigate={close} />
	</nav>
</dialog>

<style>
	.sidebar {
		position: sticky;
		top: var(--topbar-height);
		align-self: start;
		height: calc(100dvh - var(--topbar-height));
		overflow-y: auto;
		padding: var(--space-4) var(--space-3);
		border-right: var(--border);
		background: color-mix(in srgb, var(--surface) 70%, transparent);
		scrollbar-width: thin;
		overscroll-behavior: contain;
		display: flex;
		flex-direction: column;
		gap: var(--space-5);
	}

	.sidebar.collapsed {
		padding: var(--space-4) var(--space-2);
	}

	.credits {
		margin-top: auto;
		font-size: var(--text-small);
		color: var(--ink-muted);
		border-top: var(--border-small);
		padding-top: var(--space-3);
	}

	.drawer {
		margin: 0;
		width: min(320px, 88vw);
		max-width: none;
		height: 100dvh;
		max-height: none;
		padding: var(--space-4);
		border: 0;
		border-right: var(--border);
		background: var(--surface);
		color: var(--ink);
		box-shadow: var(--shadow-overlay);
		transform: translateX(-100%);
		transition:
			transform var(--dur-step) var(--ease),
			overlay var(--dur-step) allow-discrete,
			display var(--dur-step) allow-discrete;
	}

	.drawer[open] {
		transform: none;
	}

	@starting-style {
		.drawer[open] {
			transform: translateX(-100%);
		}
	}

	.drawer::backdrop {
		background: var(--backdrop);
	}

	.drawer-head {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: var(--space-4);
	}

	/* Wider screens have these in the top bar */
	.display {
		display: none;
	}

	@media (max-width: 699px) {
		.display {
			display: block;
			margin-bottom: var(--space-4);
			padding-bottom: var(--space-4);
			border-bottom: var(--border);
		}
	}

	@media (max-width: 899px) {
		.sidebar {
			display: none;
		}
	}
</style>
