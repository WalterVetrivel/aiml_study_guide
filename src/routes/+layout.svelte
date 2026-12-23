<script lang="ts">
	import type { Snippet } from 'svelte';
	import '#lib/design/base.css';
	import { page } from '$app/state';
	import Landscape from '#lib/components/layout/Landscape.svelte';
	import TopBar from '#lib/components/layout/TopBar.svelte';
	import Sidebar from '#lib/components/layout/Sidebar.svelte';
	import Breadcrumb from '#lib/components/layout/Breadcrumb.svelte';
	import Footer from '#lib/components/layout/Footer.svelte';
	import FloatingControls from '#lib/components/layout/FloatingControls.svelte';
	import Toaster from '#lib/components/ui/Toaster.svelte';
	import { ui } from '#lib/stores/ui.svelte';
	import { units, SITE_NAME, SITE_TAGLINE } from '#lib/data/nav';

	let { children }: { children: Snippet } = $props();

	const accent = $derived(
		units.find((u) => page.url.pathname.includes(`/${u.slug}`))?.accent ?? 'accent-unit-1'
	);
</script>

<svelte:head>
	<meta name="description" content={SITE_TAGLINE} />
	<meta property="og:site_name" content={SITE_NAME} />
</svelte:head>

<div class="site {accent}">
	<a class="skip" href="#main">Skip to content</a>
	<Landscape />
	<TopBar />
	<div class="shell" class:collapsed={ui.sidebarCollapsed}>
		<Sidebar />
		<div class="content">
			<main id="main" tabindex="-1">
				<Breadcrumb />
				{@render children()}
			</main>
		</div>
	</div>
	<Footer />
	<FloatingControls />
	<Toaster />
</div>

<style>
	.site {
		min-height: 100dvh;
		display: flex;
		flex-direction: column;
	}

	.skip {
		position: absolute;
		left: var(--space-2);
		top: -100px;
		z-index: 50;
		padding: var(--space-2) var(--space-4);
		border-radius: var(--radius);
		background: var(--accent-strong);
		color: var(--on-strong);
		font-weight: 600;
	}

	.skip:hover {
		color: var(--on-strong);
	}

	.skip:focus {
		top: var(--space-2);
	}

	.shell {
		flex: 1;
		display: grid;
		grid-template-columns: var(--sidebar-width) minmax(0, 1fr);
	}

	.shell.collapsed {
		grid-template-columns: var(--sidebar-rail) minmax(0, 1fr);
	}

	.content {
		min-width: 0;
		padding: 0 var(--space-6) var(--space-8);
	}

	main {
		max-width: 1280px;
		margin: 0 auto;
	}

	main:focus {
		outline: none;
	}

	@media (max-width: 899px) {
		.shell,
		.shell.collapsed {
			grid-template-columns: minmax(0, 1fr);
		}
		.content {
			padding: 0 var(--space-4) var(--space-8);
		}
	}
</style>
