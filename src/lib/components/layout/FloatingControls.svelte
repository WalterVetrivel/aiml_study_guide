<script lang="ts">
	import { ArrowUp, ChevronsDownUp, ChevronsUpDown, List, X } from '@lucide/svelte';
	import OnThisPage from './OnThisPage.svelte';
	import { glide } from './glide';
	import { onRead } from './onRead';
	import { toc } from './toc.svelte';
	import { ui } from '#lib/stores/ui.svelte';

	let scrolled = $state(false);
	let ring: SVGCircleElement | undefined = $state();
	let sheet: HTMLDialogElement | undefined = $state();

	$effect(() => {
		return onRead((read) => {
			scrolled = scrollY > 400;
			// The ring fills as the reader goes down the page
			ring?.style.setProperty('--read', String(read));
		});
	});

	$effect(() => {
		if (!sheet) return;
		if (ui.tocOpen && !sheet.open) sheet.showModal();
		if (!ui.tocOpen && sheet.open) sheet.close();
	});

	const toTop = () => {
		glide();
		window.scrollTo({ top: 0 });
		document.getElementById('main')?.focus({ preventScroll: true });
	};
	const closeSheet = () => (ui.tocOpen = false);
</script>

<div class="floating">
	{#if toc.items.length}
		<button
			type="button"
			class="btn primary otp-button"
			aria-haspopup="dialog"
			onclick={() => (ui.tocOpen = true)}
		>
			<List size={18} aria-hidden="true" /> On this page
		</button>
	{/if}
	{#if ui.showAll}
		<button type="button" class="btn" onclick={ui.showAll.toggle}>
			{#if ui.showAll.open}
				<ChevronsDownUp size={18} aria-hidden="true" /> Hide all
			{:else}
				<ChevronsUpDown size={18} aria-hidden="true" /> Show all
			{/if}
		</button>
	{/if}
	<button
		type="button"
		class="btn icon-only top"
		class:hidden={!scrolled}
		aria-label="Back to top"
		title="Back to top"
		onclick={toTop}
	>
		<svg class="ring" viewBox="0 0 44 44" aria-hidden="true">
			<circle cx="22" cy="22" r="20" />
			<circle class="read" cx="22" cy="22" r="20" pathLength="1" bind:this={ring} />
		</svg>
		<ArrowUp size={20} aria-hidden="true" />
	</button>
</div>

<dialog class="sheet" bind:this={sheet} onclose={closeSheet} aria-label="On this page">
	<div class="sheet-head">
		<button type="button" class="btn icon-only" aria-label="Close" onclick={closeSheet}>
			<X size={20} aria-hidden="true" />
		</button>
	</div>
	<OnThisPage onnavigate={closeSheet} />
</dialog>

<style>
	.floating {
		position: fixed;
		right: var(--space-4);
		bottom: var(--space-4);
		z-index: 25;
		display: flex;
		gap: var(--space-2);
		align-items: center;
	}

	.floating .btn {
		box-shadow: var(--shadow-lift);
		white-space: nowrap;
	}

	.top {
		position: relative;
		border-color: transparent;
		border-radius: 50%;
		transition:
			opacity var(--dur-hover) var(--ease),
			visibility var(--dur-hover),
			transform var(--dur-play) var(--spring),
			background-color var(--dur-hover) var(--ease);
	}

	.hidden {
		visibility: hidden;
		opacity: 0;
		transform: translateY(12px) scale(0.8);
	}

	.ring {
		position: absolute;
		inset: -1px;
		width: 44px;
		height: 44px;
		transform: rotate(-90deg);
	}

	.ring circle {
		fill: none;
		stroke: var(--line);
		stroke-width: 3;
	}

	.ring .read {
		stroke: var(--second-ink);
		stroke-dasharray: 1;
		stroke-dashoffset: calc(1 - var(--read, 0));
	}

	.otp-button {
		display: none;
	}

	.sheet {
		margin: auto 0 0 0;
		width: 100%;
		max-width: none;
		max-height: 75dvh;
		padding: var(--space-4);
		border: 0;
		border-top: var(--border);
		border-radius: var(--radius) var(--radius) 0 0;
		background: var(--surface);
		color: var(--ink);
		box-shadow: var(--shadow-overlay);
		transform: translateY(100%);
		transition:
			transform var(--dur-step) var(--ease),
			overlay var(--dur-step) allow-discrete,
			display var(--dur-step) allow-discrete;
	}

	.sheet[open] {
		transform: none;
	}

	@starting-style {
		.sheet[open] {
			transform: translateY(100%);
		}
	}

	.sheet::backdrop {
		background: var(--backdrop);
	}

	.sheet-head {
		float: right;
	}

	@media (max-width: 1239px) {
		.otp-button {
			display: inline-flex;
		}
	}

	/* The three buttons fit a very narrow phone without their icons */
	@media (max-width: 359px) {
		.floating .btn:not(.top) > :global(svg) {
			display: none;
		}
	}
</style>
