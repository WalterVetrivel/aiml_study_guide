<script lang="ts">
	import { page } from '$app/state';
	import { Menu, PanelLeftClose, PanelLeftOpen } from '@lucide/svelte';
	import { marker } from '#lib/components/ui/marker.svelte';
	import { ui } from '#lib/stores/ui.svelte';
	import { SITE_NAME } from '#lib/data/nav';
	import { href } from '#lib/paths';
	import DisplaySettings from './DisplaySettings.svelte';
	import ReadingBar from './ReadingBar.svelte';
	import SiteSearch from './SiteSearch.svelte';
	import { toc } from './toc.svelte';

	/** Site-wide pages. Units and topics are in the sidebar and the search. */
	const links = [
		{ path: '/', label: 'Home' },
		{ path: '/revision', label: 'Revision' },
		{ path: '/problems', label: 'Problems' },
		{ path: '/quiz', label: 'Quizzes' },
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

	<nav class="pages" aria-label="Site" {@attach marker('[aria-current]', () => page.route.id)}>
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

	<div class="settings"><DisplaySettings /></div>

	{#if toc.items.length}<ReadingBar />{/if}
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
		background: var(--surface);
		border-bottom: var(--border);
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
		font-family: var(--font-head);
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
		border-radius: var(--radius);
		background: var(--button-main);
		color: var(--on-strong);
		font-size: 0.95rem;
		transition:
			transform var(--dur-play) var(--spring),
			background-color var(--dur-hover) var(--ease);
	}

	.brand:hover .mark {
		background: var(--second-strong);
		transform: rotate(calc(-8deg * var(--move))) scale(calc(1 + 0.06 * var(--move)));
	}

	.name {
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.pages {
		position: relative;
		margin-left: auto;
	}

	.pages ul {
		display: flex;
		list-style: none;
		margin: 0;
		padding: 0;
	}

	.pages a {
		position: relative;
		display: grid;
		align-items: center;
		min-height: 40px;
		padding: 0 var(--space-3);
		border-radius: var(--radius);
		color: var(--ink);
		font-weight: 500;
		white-space: nowrap;
		text-decoration: none;
		transition: color var(--dur-hover) var(--ease);
	}

	/* A line grows under the link */
	.pages a:not([aria-current])::after {
		content: '';
		position: absolute;
		inset: auto var(--space-3) 5px;
		height: 2px;
		border-radius: 1px;
		background: var(--first-ink);
		transform: scaleX(0);
		transform-origin: left;
		transition: transform var(--dur-step) var(--ease);
	}

	.pages a:hover::after {
		transform: scaleX(1);
	}

	.pages a[aria-current] {
		background: var(--button-on);
		color: var(--on-strong);
	}

	.pages:global([data-marker]) a[aria-current] {
		background: none;
	}

	.pages > :global(.marker) {
		border-radius: var(--radius);
		background: var(--button-on);
	}

	@media (forced-colors: active) {
		.pages a[aria-current] {
			outline: 2px solid Highlight;
		}
	}

	.menu {
		display: none;
	}

	/* Only the dots of the two themes fit here */
	@media (max-width: 1099px) {
		.settings :global(.swatch + .text) {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
		}
	}

	@media (max-width: 1479px) {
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

	/* On phones these are in the menu */
	@media (max-width: 699px) {
		.settings {
			display: none;
		}
	}

	@media (max-width: 479px) {
		.name {
			display: none;
		}
	}
</style>
