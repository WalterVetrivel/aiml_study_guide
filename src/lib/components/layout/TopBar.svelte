<script lang="ts">
	import { page } from '$app/state';
	import { Menu, Moon, Footprints, Palette, PanelLeftClose, PanelLeftOpen } from '@lucide/svelte';
	import Switch from '#lib/components/ui/Switch.svelte';
	import { settings } from '#lib/stores/settings.svelte';
	import { ui } from '#lib/stores/ui.svelte';
	import { SITE_NAME } from '#lib/data/nav';
	import { href } from '#lib/paths';
	import SiteSearch from './SiteSearch.svelte';

	/** Site-wide pages. Units and topics are in the sidebar and the search. */
	const links = [
		{ path: '/', label: 'Home' },
		{ path: '/revision', label: 'Revision' },
		{ path: '/problems', label: 'Problems' },
		{ path: '/quiz', label: 'Quiz' },
		{ path: '/labs', label: 'Labs' },
		{ path: '/questions', label: 'Question bank' },
		{ path: '/glossary', label: 'Glossary' }
	];

	// The route id has no base path, so this works the same before and after hydration
	const isCurrent = (path: string) =>
		page.route.id === path || (path !== '/' && !!page.route.id?.startsWith(`${path}/`));
</script>

<header class="topbar">
	<div class="left">
		<button
			type="button"
			class="btn quiet icon-only menu"
			aria-label="Open navigation"
			onclick={() => (ui.drawerOpen = true)}
		>
			<Menu size={20} aria-hidden="true" />
		</button>
		<button
			type="button"
			class="btn quiet icon-only collapse"
			aria-label={ui.sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
			aria-pressed={ui.sidebarCollapsed}
			onclick={() => (ui.sidebarCollapsed = !ui.sidebarCollapsed)}
		>
			{#if ui.sidebarCollapsed}
				<PanelLeftOpen size={20} aria-hidden="true" />
			{:else}
				<PanelLeftClose size={20} aria-hidden="true" />
			{/if}
		</button>
		<a class="brand" href={href('/')}>
			<span class="mark" aria-hidden="true">AI</span>
			<span class="name">{SITE_NAME}</span>
		</a>
	</div>

	<nav class="pages" aria-label="Site">
		<ul>
			{#each links as link (link.path)}
				<li>
					<a href={href(link.path)} aria-current={isCurrent(link.path) ? 'page' : undefined}>
						{link.label}
					</a>
				</li>
			{/each}
		</ul>
	</nav>

	<SiteSearch />

	<div class="settings">
		<div class="wide">
			<Switch
				label="Green and blue colours"
				icon={Palette}
				compact
				checked={settings.palette === 'meadow'}
				onchange={() => settings.togglePalette()}
			/>
		</div>
		<Switch
			label="Dark"
			icon={Moon}
			compact
			checked={settings.theme === 'dark'}
			onchange={() => settings.toggleTheme()}
		/>
		<div class="wide">
			<Switch
				label="Reduce motion"
				icon={Footprints}
				compact
				checked={settings.motion === 'reduce'}
				onchange={() => settings.toggleMotion()}
			/>
		</div>
	</div>
</header>

<style>
	.topbar {
		position: sticky;
		top: 0;
		z-index: 30;
		display: flex;
		align-items: center;
		gap: var(--space-4);
		height: var(--topbar-height);
		padding: 0 var(--space-4);
		background: var(--surface-muted);
		border-bottom: var(--border);
		box-shadow: var(--shadow-bar);
	}

	.left {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		min-width: 0;
	}

	.brand {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		text-decoration: none;
		color: var(--ink);
		font-weight: 700;
		font-size: 1.0625rem;
		line-height: 1.1;
		min-width: 0;
	}

	.brand:hover {
		color: var(--ink);
	}

	.mark {
		display: grid;
		place-items: center;
		width: 36px;
		height: 36px;
		flex: none;
		border: 1px solid var(--button-main-edge);
		border-radius: var(--radius);
		background: var(--button-main);
		color: var(--on-strong);
		font-size: 0.95rem;
	}

	.name {
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.pages {
		margin-left: auto;
	}

	.pages ul {
		display: flex;
		gap: var(--space-1);
		list-style: none;
		margin: 0;
		padding: 0;
	}

	.pages a {
		display: grid;
		align-items: center;
		min-height: 40px;
		padding: 0 var(--space-3);
		border: 1px solid transparent;
		border-radius: var(--radius);
		color: var(--ink);
		font-weight: 500;
		white-space: nowrap;
		text-decoration: none;
	}

	.pages a:hover {
		border-color: var(--edge);
		background: var(--button-hover);
		box-shadow: var(--shadow-button);
	}

	.pages a[aria-current='page'] {
		border-color: var(--button-on-edge);
		background: var(--button-on);
		box-shadow: var(--shadow-pressed);
		color: var(--on-strong);
	}

	.settings {
		display: flex;
		gap: var(--space-2);
	}

	.menu {
		display: none;
	}

	@media (max-width: 1459px) {
		.pages {
			display: none;
		}
		.topbar :global(.trigger) {
			margin-left: auto;
		}
	}

	@media (max-width: 899px) {
		.menu {
			display: inline-flex;
		}
		.collapse {
			display: none;
		}
		.topbar {
			padding: 0 var(--space-2);
			gap: var(--space-2);
		}
	}

	/* On phones these two switches are in the menu */
	@media (max-width: 639px) {
		.wide {
			display: none;
		}
	}

	@media (max-width: 479px) {
		.name {
			display: none;
		}
	}
</style>
