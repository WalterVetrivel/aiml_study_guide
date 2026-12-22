<script lang="ts">
	/**
	 * A glossary term. Hover or focus shows the one-line definition as a tooltip.
	 * Click or tap opens a toggletip with an example and a link to where it is taught.
	 */
	import type { Snippet } from 'svelte';
	import { ArrowRight } from '@lucide/svelte';
	import { glossaryById } from '#lib/data/glossary';
	import { clampToViewport } from '#lib/components/ui/position';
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
	let root: HTMLSpanElement | undefined = $state();
	let tip: HTMLSpanElement | undefined = $state();
	let panel: HTMLSpanElement | undefined = $state();

	const place = () => {
		if (tip) clampToViewport(tip);
		if (panel) clampToViewport(panel);
	};

	// The hidden tooltip still takes up layout space, so keep it inside the
	// viewport at all times. Otherwise it can make a phone page scroll sideways.
	$effect(() => {
		const placeTip = () => {
			if (tip) clampToViewport(tip);
		};
		placeTip();
		void document.fonts?.ready.then(placeTip);
		window.addEventListener('resize', placeTip);
		return () => window.removeEventListener('resize', placeTip);
	});

	$effect(() => {
		if (!open) return;
		queueMicrotask(place);
		const onDoc = (e: PointerEvent) => {
			if (root && !root.contains(e.target as Node)) open = false;
		};
		document.addEventListener('pointerdown', onDoc);
		return () => document.removeEventListener('pointerdown', onDoc);
	});

	const onkeydown = (e: KeyboardEvent) => {
		if (e.key === 'Escape') {
			open = false;
			tip?.classList.add('suppressed');
		}
	};
</script>

{#if entry}
	<span class="term" bind:this={root}>
		<button
			type="button"
			class="trigger"
			aria-describedby={`${uid}-tip`}
			aria-expanded={open}
			onclick={() => (open = !open)}
			onpointerenter={() => {
				tip?.classList.remove('suppressed');
				place();
			}}
			onfocus={() => {
				tip?.classList.remove('suppressed');
				place();
			}}
			{onkeydown}
		>
			{#if children}{@render children()}{:else}{entry.term}{/if}
		</button><span id={`${uid}-tip`} role="tooltip" class="tip" class:hidden={open} bind:this={tip}>
			{entry.definition}
		</span><span class="panel" role="status" bind:this={panel}>
			{#if open}<span class="panel-inner">
					<span class="panel-term">{entry.term}</span>
					<span class="panel-def">{entry.definition}</span>
					{#if entry.example}<span class="panel-ex">
							<span class="ex-label">Example</span>
							{entry.example}
						</span>{/if}
					{#if entry.taught && isLive(entry.taught)}<a class="learn" href={href(entry.taught)}>
							Learn more <ArrowRight size={14} aria-hidden="true" />
						</a>{/if}
				</span>{/if}
		</span>
	</span>
{:else}
	<!-- Unknown glossary id: render the text plainly; the glossary check flags it -->
	{#if children}{@render children()}{/if}
{/if}

<style>
	.term {
		position: relative;
		display: inline;
	}

	.trigger {
		display: inline;
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		text-align: start;
		text-decoration: underline dotted var(--highlight);
		text-decoration-thickness: 3px;
		text-underline-offset: 4px;
		cursor: help;
	}

	.trigger:hover,
	.trigger[aria-expanded='true'] {
		background: var(--highlight);
		color: var(--on-block);
	}

	.tip,
	.panel-inner {
		position: absolute;
		left: 0;
		top: calc(100% + 8px);
		z-index: 20;
		width: max-content;
		max-width: min(20rem, calc(100vw - 16px));
		translate: var(--shift, 0px) 0;
		border: var(--border);
		background: var(--surface);
		color: var(--ink);
		font-size: var(--text-small);
		font-weight: 400;
		line-height: 1.45;
		text-align: left;
		box-shadow: var(--shadow-button);
	}

	.tip {
		padding: var(--space-2) var(--space-3);
		opacity: 0;
		visibility: hidden;
		transition:
			opacity var(--dur-tip) var(--ease),
			visibility 0s linear var(--dur-tip);
		pointer-events: none;
	}

	.trigger:hover + .tip:not(.hidden, .suppressed),
	.trigger:focus-visible + .tip:not(.hidden, .suppressed) {
		opacity: 1;
		visibility: visible;
		transition-delay: 0s;
	}

	.panel-inner {
		display: grid;
		gap: var(--space-2);
		padding: 0 0 var(--space-3);
		box-shadow: var(--shadow-card);
	}

	.panel-term {
		padding: var(--space-1) var(--space-3);
		background: var(--highlight);
		color: var(--on-block);
		border-bottom: var(--border);
		font-weight: 800;
	}

	.panel-def,
	.panel-ex,
	.learn {
		padding: 0 var(--space-3);
	}

	.panel-ex {
		padding-top: var(--space-2);
		border-top: var(--border-small);
		border-top-style: dashed;
	}

	.ex-label {
		font-weight: 800;
		font-variant-caps: all-small-caps;
	}

	.learn {
		display: inline-flex;
		align-items: center;
		gap: var(--space-1);
		font-weight: 700;
		justify-self: start;
	}
</style>
