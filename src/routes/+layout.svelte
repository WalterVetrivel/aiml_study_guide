<script lang="ts">
	import { onMount, type Snippet } from 'svelte';
	import '#lib/design/base.css';
	import { navigating, page } from '$app/state';
	import Landscape from '#lib/components/layout/Landscape.svelte';
	import TopBar from '#lib/components/layout/TopBar.svelte';
	import Sidebar from '#lib/components/layout/Sidebar.svelte';
	import PageBar from '#lib/components/layout/PageBar.svelte';
	import Footer from '#lib/components/layout/Footer.svelte';
	import FloatingControls from '#lib/components/layout/FloatingControls.svelte';
	import BringProgress from '#lib/components/student/BringProgress.svelte';
	import NameDialog from '#lib/components/student/NameDialog.svelte';
	import SignIn from '#lib/components/student/SignIn.svelte';
	import Unlocked from '#lib/components/progress/Unlocked.svelte';
	import Toaster from '#lib/components/ui/Toaster.svelte';
	import { glideOnClick } from '#lib/components/layout/glide';
	import { attempts } from '#lib/stores/attempts.svelte';
	import { progress } from '#lib/stores/games.svelte';
	import { pageTurn } from '#lib/stores/pageTurn.svelte';
	import { reading } from '#lib/stores/reading.svelte';
	import { session } from '#lib/stores/session.svelte';
	import { splash } from '#lib/stores/splash';
	import { student } from '#lib/stores/student.svelte';
	import { study } from '#lib/stores/study.svelte';
	import { ui } from '#lib/stores/ui.svelte';
	import { units, SITE_NAME, SITE_TAGLINE } from '#lib/data/nav';

	let { children }: { children: Snippet } = $props();
	const turn = pageTurn();

	/** What this browser remembers. Another tab can change it. */
	const loadSaved = () => {
		reading.load();
		attempts.load();
		progress.load();
		study.load();
		student.load();
		session.load();
	};
	onMount(() => {
		loadSaved();
		splash.entered = true;
	});

	// The guide counts each page once, and then looks for new achievements
	$effect(() => {
		if (study.ready) study.visit(page.route.id);
	});
	$effect(() => {
		if (study.ready) study.update(attempts.list);
	});

	const accent = $derived(
		units.find((u) => page.url.pathname.includes(`/${u.slug}`))?.accent ?? 'accent-unit-1'
	);
</script>

<svelte:head>
	<meta name="description" content={SITE_TAGLINE} />
	<meta property="og:site_name" content={SITE_NAME} />
</svelte:head>

<svelte:window onclick={glideOnClick} onstorage={loadSaved} />

<div class="site {accent}">
	<a class="skip" href="#main">Skip to content</a>
	<Landscape />
	<TopBar />
	<!-- Shows only when a page takes longer than a moment to arrive -->
	{#if navigating.to}<div class="loading" aria-hidden="true"></div>{/if}
	<div class="shell" class:collapsed={ui.sidebarCollapsed}>
		<Sidebar />
		<div class="content">
			<main
				id="main"
				tabindex="-1"
				class:skeleton={turn.phase === 'skeleton'}
				class:enter={turn.phase === 'enter'}
				aria-busy={turn.phase === 'skeleton'}
			>
				<PageBar />
				{@render children()}
			</main>
		</div>
	</div>
	<Footer />
	<FloatingControls />
	<NameDialog />
	{#if session.enabled}<SignIn />{/if}
	<BringProgress onadded={loadSaved} />
	<Toaster />
	<Unlocked />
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

	.loading {
		position: fixed;
		inset: var(--topbar-height) 0 auto;
		z-index: 31;
		height: 3px;
		overflow: hidden;
		animation: appear 1ms 150ms backwards;
	}

	.loading::after {
		content: '';
		position: absolute;
		inset: 0;
		width: 40%;
		background: var(--second-ink);
		animation: pass 1.1s var(--ease) infinite;
	}

	@keyframes appear {
		from {
			visibility: hidden;
		}
	}

	@keyframes pass {
		from {
			transform: translateX(-100%);
		}
		to {
			transform: translateX(250%);
		}
	}

	.shell {
		flex: 1;
		display: grid;
		grid-template-columns: var(--sidebar-width) minmax(0, 1fr);
		transition: grid-template-columns var(--dur-step) var(--ease);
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
