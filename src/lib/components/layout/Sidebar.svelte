<script lang="ts">
	import { Footprints, Palette, X } from '@lucide/svelte';
	import NavTree from './NavTree.svelte';
	import Switch from '#lib/components/ui/Switch.svelte';
	import { settings } from '#lib/stores/settings.svelte';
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
	<nav aria-label="Pages">
		<NavTree onnavigate={close} />
	</nav>
	<div class="switches">
		<Switch
			label="Green and blue colours"
			icon={Palette}
			checked={settings.palette === 'meadow'}
			onchange={() => settings.togglePalette()}
		/>
		<Switch
			label="Reduce motion"
			icon={Footprints}
			checked={settings.motion === 'reduce'}
			onchange={() => settings.toggleMotion()}
		/>
	</div>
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

	/* Wider screens have these switches in the top bar */
	.switches {
		display: none;
	}

	@media (max-width: 639px) {
		.switches {
			display: grid;
			gap: var(--space-2);
			margin-top: var(--space-4);
			padding-top: var(--space-4);
			border-top: var(--border);
		}
	}

	@media (max-width: 899px) {
		.sidebar {
			display: none;
		}
	}
</style>
