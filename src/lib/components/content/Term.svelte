<script lang="ts">
	/**
	 * A glossary term with one tooltip. Hover or focus shows the definition. Click or
	 * tap keeps it open and adds an example and a link to where the term is taught.
	 */
	import { tick, type Snippet } from 'svelte';
	import { ArrowRight } from '@lucide/svelte';
	import { glossaryById } from '#lib/data/glossary';
	import { placeNear } from '#lib/components/ui/position';
	import { href } from '#lib/paths';
	import { isLive } from '#lib/data/nav';

	interface Props {
		id: string;
		children?: Snippet;
	}

	let { id, children }: Props = $props();
	const entry = $derived(glossaryById.get(id));
	const uid = $props.id();

	let open = $state(false);
	let hovered = $state(false);
	let focused = $state(false);
	let side = $state<'above' | 'below'>('above');
	let root: HTMLSpanElement | undefined = $state();
	let trigger: HTMLButtonElement | undefined = $state();
	let tip: HTMLSpanElement | undefined = $state();

	const shown = $derived(open || hovered || focused);

	const close = () => (open = hovered = focused = false);

	// Listen only while the tooltip shows: a page can have many terms
	$effect(() => {
		if (!shown) return;
		// Opening adds an example and a link, which changes the size
		void open;
		const place = () => {
			if (!trigger || !tip) return;
			const bar = document.querySelector('header.topbar')?.getBoundingClientRect().bottom ?? 0;
			side = placeNear(trigger, tip, Math.max(0, bar));
		};
		void tick().then(place);

		const onPointerDown = (e: PointerEvent) => {
			if (!root?.contains(e.target as Node)) close();
		};
		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key !== 'Escape') return;
			if (tip?.contains(document.activeElement)) trigger?.focus();
			close();
		};
		document.addEventListener('pointerdown', onPointerDown);
		document.addEventListener('keydown', onKeyDown);
		window.addEventListener('scroll', place, { capture: true, passive: true });
		window.addEventListener('resize', place);
		return () => {
			document.removeEventListener('pointerdown', onPointerDown);
			document.removeEventListener('keydown', onKeyDown);
			window.removeEventListener('scroll', place, { capture: true });
			window.removeEventListener('resize', place);
		};
	});

	const onfocusout = (e: FocusEvent) => {
		focused = false;
		if (e.relatedTarget && !root?.contains(e.relatedTarget as Node)) close();
	};
</script>

{#if entry}
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<span
		class="term"
		bind:this={root}
		onpointerenter={(e) => (hovered = e.pointerType !== 'touch')}
		onpointerleave={() => (hovered = false)}
		{onfocusout}
	>
		<button
			type="button"
			class="trigger"
			bind:this={trigger}
			aria-describedby={`${uid}-tip`}
			aria-expanded={open}
			onclick={() => (open = !open)}
			onfocus={() => (focused = trigger?.matches(':focus-visible') ?? false)}
		>
			{#if children}{@render children()}{:else}{entry.term}{/if}
		</button><span class="tip {side}" class:shown bind:this={tip}>
			{#if open}<span class="name">{entry.term}</span>{/if}
			<span id={`${uid}-tip`} role="tooltip" class="definition">
				{entry.definition}
			</span>
			<span role="status" class="more">
				{#if open}
					{#if entry.example}<span class="example">
							<span class="label">Example</span>
							{entry.example}
						</span>{/if}
					{#if entry.taught && isLive(entry.taught)}<a class="learn" href={href(entry.taught)}>
							Learn more <ArrowRight size={14} aria-hidden="true" />
						</a>{/if}
				{/if}
			</span>
		</span>
	</span>
{:else}
	<!-- Unknown glossary id: render the text plainly; the glossary check flags it -->
	{#if children}{@render children()}{/if}
{/if}

<style>
	.trigger {
		display: inline;
		padding: 0;
		border: 0;
		border-radius: var(--radius);
		background: none;
		color: inherit;
		font: inherit;
		text-align: start;
		text-decoration: underline dotted var(--second-ink);
		text-decoration-thickness: 2px;
		text-underline-offset: 4px;
		cursor: help;
		transition:
			background-color var(--dur-hover) var(--ease),
			text-underline-offset var(--dur-hover) var(--ease);
	}

	.trigger:hover,
	.trigger[aria-expanded='true'] {
		background: var(--second-tint);
		color: var(--ink);
		text-underline-offset: 3px;
	}

	/* Fixed, so that a scrolling table cannot cut it off */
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
		font-size: var(--text-small);
		font-style: normal;
		font-weight: 400;
		line-height: 1.45;
		text-align: left;
		white-space: normal;
	}

	.tip.shown {
		display: block;
		animation: show var(--dur-hover) var(--ease);
	}

	@keyframes show {
		from {
			opacity: 0;
			transform: translateY(calc(5px * var(--move)));
		}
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

	/* Fills the gap, so that the mouse can move from the word into the tooltip */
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

	.name,
	.definition,
	.example {
		display: block;
	}

	.name,
	.label {
		font-weight: 600;
	}

	.example,
	.learn {
		margin-top: var(--space-2);
	}

	.learn {
		display: inline-flex;
		align-items: center;
		gap: var(--space-1);
		color: var(--tip-link);
		font-weight: 600;
	}

	.learn:hover {
		color: var(--tip-ink);
	}

	.learn:focus-visible {
		outline-color: var(--tip-link);
	}
</style>
