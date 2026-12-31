<script lang="ts">
	import { X } from '@lucide/svelte';
	import Greeting from '#lib/components/student/Greeting.svelte';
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

<aside
	class="sidebar"
	class:collapsed={ui.sidebarCollapsed}
	class:moved={ui.sidebarMoved}
	aria-label="Site"
>
	<div class="links">
		<div class="scroller">
		<nav aria-label="Pages">
			<NavTree rail={ui.sidebarCollapsed} />
		</nav>
		{#if !ui.sidebarCollapsed}
			<p class="credits">Built for students. Always check your textbooks and class notes.</p>
		{/if}
		</div>
		<div class="foot"><DisplaySettings rail={ui.sidebarCollapsed} /></div>
	</div>
</aside>

<dialog class="drawer" bind:this={dialog} onclose={close} aria-label="Navigation">
	<div class="drawer-head">
		<Greeting onedit={close} />
		<button type="button" class="btn icon-only" aria-label="Close navigation" onclick={close}>
			<X size={20} aria-hidden="true" />
		</button>
	</div>
	<nav aria-label="Pages">
		<NavTree onnavigate={close} />
	</nav>
</dialog>

<style>
	/* As tall as the page, so that the greeting stays in place to the end of it */
	.sidebar {
		--hello-height: 0px;

		overflow: clip;
		background: color-mix(in srgb, var(--surface) 70%, transparent);
	}

	.collapsed {
		--hello-height: 0px;
	}

	/* The links scroll under the greeting, which stays */
	.links {
		position: sticky;
		top: calc(var(--topbar-height) + var(--hello-height));
		height: calc(100dvh - var(--topbar-height) - var(--hello-height));
		display: flex;
		flex-direction: column;
	}

	/* Light or dark, and reduced motion: always in reach */
	.foot {
		flex: none;
		display: grid;
		justify-items: center;
		padding: var(--space-2) var(--space-3);
		border-top: var(--border);
	}

	.scroller {
		flex: 1;
		min-height: 0;
		overflow: hidden auto;
		padding: var(--space-4) var(--space-3);
		scrollbar-width: thin;
		overscroll-behavior: contain;
		display: flex;
		flex-direction: column;
		gap: var(--space-5);
	}

	.hello {
		position: sticky;
		top: var(--topbar-height);
		z-index: 1;
		height: var(--hello-height);
		padding: var(--space-2) var(--space-3);
		border-bottom: var(--border);
		/* The colour of the sidebar, but solid */
		background: color-mix(in srgb, var(--surface) 70%, var(--paper));
	}

	.collapsed .scroller {
		padding: var(--space-4) var(--space-2);
	}

	/* The new menu fades in while the sidebar changes its width. The words keep the
	   full width from the start, so that they do not wrap on the way. */
	.moved > .hello > :global(*),
	.moved .scroller > nav > :global(.tree),
	.moved .scroller > .credits {
		animation: unfold var(--dur-step) var(--ease);
	}

	.moved .scroller > nav > :global(.rail) {
		animation: settle var(--dur-step) var(--ease);
	}

	@keyframes unfold {
		from {
			opacity: 0;
		}
		from,
		to {
			width: calc(var(--sidebar-width) - 2 * var(--space-3) - 1px);
		}
	}

	/* The icons start on the left, where they end */
	@keyframes settle {
		from {
			opacity: 0;
		}
		from,
		to {
			width: calc(var(--sidebar-rail) - 2 * var(--space-2) - 1px);
		}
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
		opacity: 0;
		transition:
			opacity var(--dur-step) var(--ease),
			overlay var(--dur-step) allow-discrete,
			display var(--dur-step) allow-discrete;
	}

	.drawer[open]::backdrop {
		opacity: 1;
	}

	@starting-style {
		.drawer[open]::backdrop {
			opacity: 0;
		}
	}

	.drawer-head {
		display: flex;
		gap: var(--space-3);
		justify-content: space-between;
		align-items: center;
		margin-bottom: var(--space-4);
	}

	@media (max-width: 899px) {
		.sidebar {
			display: none;
		}
	}
</style>
