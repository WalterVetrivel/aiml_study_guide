<script lang="ts">
	/**
	 * Tells the reader about a new achievement, in the corner. It goes by itself, but not
	 * while the pointer or the keyboard is on it. The progress page has the same news.
	 */
	import { Trophy, X } from '@lucide/svelte';
	import { page } from '$app/state';
	import { href } from '#lib/paths';
	import { study } from '#lib/stores/study.svelte';
	import AchievementMedal from './AchievementMedal.svelte';

	const SECONDS = 9;
	let box: HTMLElement | undefined = $state();
	let held = $state(false);

	const count = $derived(study.news.length);
	/** Two or more at once make one message, such as on the first visit after an update of the site */
	const first = $derived(study.news.at(-1));
	const others = $derived(count - 1);
	const close = () => (study.news = []);

	$effect(() => {
		if (!box?.showPopover) return;
		// Showing it again puts it over a dialog that has opened since
		if (count) {
			if (box.matches(':popover-open')) box.hidePopover();
			box.showPopover();
		} else if (box.matches(':popover-open')) box.hidePopover();
	});

	$effect(() => {
		if (!count || held) return;
		const timer = setTimeout(close, SECONDS * 1000);
		return () => clearTimeout(timer);
	});
</script>

<div
	class="unlocked"
	class:empty={!count}
	popover="manual"
	role="region"
	aria-label="Achievements"
	bind:this={box}
	onpointerenter={() => (held = true)}
	onpointerleave={() => (held = false)}
	onfocusin={() => (held = true)}
	onfocusout={() => (held = false)}
>
	{#if first}
		{#key first.id}
			<div class="medal"><AchievementMedal achievement={first} earned /></div>
		{/key}
		<div class="text">
			<p class="what">
				{first.group === 'Hidden' ? 'Hidden achievement found' : 'New achievement'}
			</p>
			<p class="title">{first.title}</p>
			<p>{others ? `and ${others} more` : first.how}</p>
			{#if page.route.id !== '/progress'}
				<a href={href('/progress') + '#achievements'} onclick={close}>
					<Trophy size={16} aria-hidden="true" /> See your achievements
				</a>
			{/if}
		</div>
		<button type="button" class="btn quiet icon-only" aria-label="Close" onclick={close}>
			<X size={18} aria-hidden="true" />
		</button>
	{/if}
</div>
<!-- Always on the page, so that screen readers notice the change -->
<p class="visually-hidden" role="status">
	{#if first}
		New achievement: {first.title}. {others ? `And ${others} more.` : first.how}
	{/if}
</p>

<style>
	.unlocked {
		position: fixed;
		inset: auto auto var(--space-4) var(--space-4);
		z-index: 41;
		display: grid;
		grid-template-columns: 72px minmax(0, 1fr) auto;
		gap: var(--space-4);
		align-items: center;
		width: min(400px, calc(100vw - 2 * var(--space-4)));
		margin: 0;
		padding: var(--space-3) var(--space-3) var(--space-3) var(--space-4);
		overflow: visible;
		border: 0;
		border-radius: var(--radius);
		background: var(--surface);
		color: var(--ink);
		box-shadow: var(--shadow-overlay);
		animation: arrive var(--dur-play) var(--spring);
	}

	.empty {
		display: none;
	}

	.medal {
		animation: swing 900ms var(--spring) 120ms backwards;
	}

	.text {
		line-height: 1.4;
	}

	.what {
		color: var(--ink-muted);
		font-size: var(--text-small);
	}

	.title {
		font-family: var(--font-head);
		font-size: var(--text-sub);
		font-weight: 700;
	}

	a {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		min-height: 32px;
		font-weight: 500;
	}

	.btn {
		align-self: start;
	}

	@keyframes arrive {
		from {
			opacity: 0;
			transform: translateY(calc(32px * var(--move)));
		}
	}

	@keyframes swing {
		from {
			transform: rotate(calc(-50deg * var(--move))) scale(calc(1 - 0.7 * var(--move)));
		}
	}

	/* Above the floating buttons */
	@media (max-width: 899px) {
		.unlocked {
			bottom: calc(var(--space-4) + 44px + var(--space-3));
		}
	}

	@media print {
		.unlocked {
			display: none;
		}
	}
</style>
