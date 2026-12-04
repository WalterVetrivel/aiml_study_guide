<script lang="ts">
	import { page } from '$app/state';
	import { Menu, Moon, Footprints, PanelLeftClose, PanelLeftOpen } from '@lucide/svelte';
	import Switch from '#lib/components/ui/Switch.svelte';
	import { settings } from '#lib/stores/settings.svelte';
	import { ui } from '#lib/stores/ui.svelte';
	import { units, SITE_NAME } from '#lib/data/nav';
	import { href } from '#lib/paths';

	const current = $derived(page.url.pathname);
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

	<nav class="units" aria-label="Units">
		<ul>
			{#each units as unit (unit.id)}
				{@const active = current.includes(`/${unit.slug}`)}
				<li class={unit.accent}>
					<a
						href={href(`/${unit.slug}`)}
						aria-current={active ? 'page' : undefined}
						title={unit.title}
					>
						Unit {unit.number}
					</a>
				</li>
			{/each}
		</ul>
	</nav>

	<div class="settings">
		<Switch
			label="Dark"
			icon={Moon}
			compact
			checked={settings.theme === 'dark'}
			onchange={() => settings.toggleTheme()}
		/>
		<Switch
			label="Reduce motion"
			icon={Footprints}
			compact
			checked={settings.motion === 'reduce'}
			onchange={() => settings.toggleMotion()}
		/>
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
		font-weight: 900;
		text-transform: uppercase;
		letter-spacing: -0.01em;
		line-height: 1.1;
		min-width: 0;
	}

	.brand:hover {
		background: none;
		color: inherit;
	}

	.mark {
		display: grid;
		place-items: center;
		width: 36px;
		height: 36px;
		flex: none;
		background: var(--unit-1);
		color: var(--on-block);
		border: var(--border);
		box-shadow: 3px 3px 0 0 var(--shadow-colour);
		font-size: 0.95rem;
	}

	.name {
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.units {
		margin-left: auto;
	}

	.units ul {
		display: flex;
		gap: var(--space-2);
		list-style: none;
		margin: 0;
		padding: 0;
	}

	.units a {
		display: block;
		padding: var(--space-1) var(--space-3);
		border: var(--border);
		font-weight: 700;
		text-decoration: none;
		background: var(--surface);
		transition: transform var(--dur-press) var(--ease);
	}

	.units a:hover,
	.units a[aria-current='page'] {
		background: var(--accent);
		color: var(--on-block);
	}

	.units a[aria-current='page'] {
		box-shadow: 3px 3px 0 0 var(--shadow-colour);
	}

	.settings {
		display: flex;
		gap: var(--space-2);
	}

	.menu {
		display: none;
	}

	@media (max-width: 1199px) {
		.units {
			display: none;
		}
		.settings {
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

	@media (max-width: 479px) {
		.name {
			display: none;
		}
	}
</style>
