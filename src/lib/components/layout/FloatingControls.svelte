<script lang="ts">
	import { ArrowUp, List, X } from '@lucide/svelte';
	import OnThisPage from './OnThisPage.svelte';
	import { toc } from './toc.svelte';
	import { ui } from '#lib/stores/ui.svelte';

	let scrolled = $state(false);
	let sheet: HTMLDialogElement | undefined = $state();

	$effect(() => {
		const onScroll = () => (scrolled = window.scrollY > 600);
		onScroll();
		window.addEventListener('scroll', onScroll, { passive: true });
		return () => window.removeEventListener('scroll', onScroll);
	});

	$effect(() => {
		if (!sheet) return;
		if (ui.tocOpen && !sheet.open) sheet.showModal();
		if (!ui.tocOpen && sheet.open) sheet.close();
	});

	const toTop = () => {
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
	<button
		type="button"
		class="btn icon-only top"
		class:hidden={!scrolled}
		aria-label="Back to top"
		title="Back to top"
		onclick={toTop}
	>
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
		box-shadow: var(--shadow-overlay);
	}

	.hidden {
		visibility: hidden;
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
	}

	.sheet::backdrop {
		background: rgb(0 0 0 / 0.45);
	}

	.sheet-head {
		display: flex;
		justify-content: flex-end;
	}

	@media (max-width: 1199px) {
		.otp-button {
			display: inline-flex;
		}
	}
</style>
