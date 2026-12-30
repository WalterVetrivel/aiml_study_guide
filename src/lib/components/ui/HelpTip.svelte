<script lang="ts">
	/** A question mark with a short note. Hover or focus shows the note, and a click or tap keeps it open. */
	import { tick, type Snippet } from 'svelte';
	import { CircleQuestionMark } from '@lucide/svelte';
	import { placeNear } from './position';

	interface Props {
		/** What the note is about, for screen readers */
		label: string;
		children: Snippet;
	}

	let { label, children }: Props = $props();
	const uid = $props.id();

	let open = $state(false);
	let hovered = $state(false);
	let focused = $state(false);
	let side = $state<'above' | 'below'>('above');
	let root: HTMLSpanElement | undefined = $state();
	let button: HTMLButtonElement | undefined = $state();
	let tip: HTMLSpanElement | undefined = $state();

	const shown = $derived(open || hovered || focused);
	const close = () => (open = hovered = focused = false);

	function place() {
		if (!shown || !button || !tip) return;
		const bar = document.querySelector('header.topbar')?.getBoundingClientRect().bottom ?? 0;
		side = placeNear(button, tip, Math.max(0, bar));
	}

	$effect(() => {
		if (shown) void tick().then(place);
	});
</script>

<svelte:window onscroll={place} onresize={place} />
<svelte:document
	onpointerdown={(e: PointerEvent) => {
		if (shown && !root?.contains(e.target as Node)) close();
	}}
	onkeydown={(e: KeyboardEvent) => {
		if (e.key === 'Escape') close();
	}}
/>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<span
	class="help"
	bind:this={root}
	onpointerenter={(e) => (hovered = e.pointerType !== 'touch')}
	onpointerleave={() => (hovered = false)}
>
	<button
		type="button"
		bind:this={button}
		aria-label={label}
		aria-describedby={`${uid}-tip`}
		onclick={() => (open = !open)}
		onfocus={() => (focused = button?.matches(':focus-visible') ?? false)}
		onblur={close}
	>
		<CircleQuestionMark size={20} aria-hidden="true" />
	</button><span id={`${uid}-tip`} role="tooltip" class="tip {side}" class:shown bind:this={tip}>
		{@render children()}
	</span>
</span>

<style>
	.help {
		display: inline-flex;
		vertical-align: middle;
	}

	button {
		display: grid;
		place-items: center;
		width: 36px;
		height: 36px;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: none;
		color: inherit;
		cursor: help;
		transition: background-color var(--dur-hover) var(--ease);
	}

	button:hover {
		background: color-mix(in srgb, currentColor 14%, transparent);
	}

	button:focus-visible {
		outline-color: currentColor;
	}

	/* Fixed, so that a card cannot cut it off */
	.tip {
		display: none;
		position: fixed;
		left: 0;
		top: 0;
		z-index: 20;
		translate: var(--x, 0) var(--y, 0);
		width: max-content;
		max-width: min(300px, calc(100vw - 16px));
		padding: var(--space-3) 14px;
		border-radius: var(--radius);
		background: var(--tip);
		color: var(--tip-ink);
		box-shadow: var(--shadow-overlay);
		font-family: var(--font-sans);
		font-size: var(--text-small);
		font-weight: 400;
		line-height: 1.45;
	}

	.shown {
		display: block;
	}

	/* The pointer */
	.tip::before {
		content: '';
		position: absolute;
		left: var(--pointer, 50%);
		width: 10px;
		height: 10px;
		background: inherit;
		transform: translateX(-50%) rotate(45deg);
	}

	/* Fills the gap, so that the mouse can move from the button into the note */
	.tip::after {
		content: '';
		position: absolute;
		inset-inline: 0;
		height: 12px;
	}

	.above::before {
		bottom: -4px;
	}

	.above::after {
		top: 100%;
	}

	.below::before {
		top: -4px;
	}

	.below::after {
		bottom: 100%;
	}
</style>
