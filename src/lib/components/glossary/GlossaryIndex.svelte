<script lang="ts">
	/**
	 * The index beside the glossary. On wide screens it is like "On this page". On
	 * small ones it is a strip of letters on the right edge, like the one of a phone's
	 * contacts: tap a letter, or slide a finger along them.
	 */
	import { marker } from '#lib/components/ui/marker.svelte';
	import type { Group, GroupBy } from '#lib/data/glossaryGroups';

	interface Props {
		groups: Group[];
		by: GroupBy;
		/** The id of the group that the reader is in */
		active: string | null;
	}

	let { groups, by, active }: Props = $props();
	/** The letter under the finger */
	let held = $state<string>();

	function slide(event: PointerEvent) {
		if (event.pointerType === 'mouse' || !event.isPrimary) return;
		const strip = event.currentTarget as HTMLElement;
		if (event.type === 'pointerdown') strip.setPointerCapture(event.pointerId);
		else if (!strip.hasPointerCapture(event.pointerId)) return;
		// Only the height counts, so the finger can drift to the side
		const { left, width } = strip.getBoundingClientRect();
		const link = document.elementFromPoint(left + width / 2, event.clientY)?.closest('a');
		if (!link || !strip.contains(link)) return;
		const at = groups.find((g) => `#${g.id}` === link.getAttribute('href'));
		if (!at || at.short === held) return;
		held = at.short;
		document.getElementById(at.id)?.scrollIntoView({ block: 'start' });
	}

	const release = () => (held = undefined);
</script>

<nav class="index {by}" aria-label={by === 'letter' ? 'Letters' : 'Units'}>
	<p class="title">{by === 'letter' ? 'A to Z' : 'Units'}</p>
	<div
		class="line"
		role="presentation"
		onpointerdown={slide}
		onpointermove={slide}
		onpointerup={release}
		onpointercancel={release}
		{@attach marker('a[aria-current]', () => [active, groups])}
	>
		<ul>
			{#each groups as { id, short, entries } (id)}
				<li>
					<a
						href={`#${id}`}
						aria-current={active === id ? 'location' : undefined}
						draggable="false"
					>
						<span class="short">
							{#if by === 'unit'}<span class="visually-hidden">Unit</span>{/if}
							{short}
						</span>
						<span class="long">{by === 'unit' ? `Unit ${short}` : short}</span>
						<span class="count">{entries.length}<span class="visually-hidden"> terms</span></span>
					</a>
				</li>
			{/each}
		</ul>
	</div>
</nav>

{#if held}<div class="bubble" aria-hidden="true">{held}</div>{/if}

<style>
	.index {
		position: sticky;
		top: calc(var(--topbar-height) + var(--space-4));
		display: flex;
		flex-direction: column;
		/* It starts below the breadcrumbs, and must fit there too */
		max-height: calc(100dvh - var(--topbar-height) - 108px);
	}

	.title {
		margin-bottom: var(--space-3);
		font-family: var(--font-head);
		font-size: 1.0625rem;
		font-weight: 700;
	}

	.line {
		position: relative;
		display: flex;
		min-height: 0;
	}

	.line::before {
		content: '';
		position: absolute;
		inset: 0 auto 0 0;
		width: 1px;
		background: var(--edge);
		opacity: 0.55;
	}

	/* The background of a link under the pointer goes behind the line and the marker */
	.line::before,
	.line > :global(.marker) {
		z-index: 1;
	}

	/* Only its left edge shows, over the line */
	.line > :global(.marker) {
		margin-left: -1px;
		border-left: 3px solid var(--second-ink);
	}

	/* The letters share the height of the window, so all of them stay in view */
	ul {
		display: flex;
		flex: 1;
		flex-direction: column;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		display: flex;
		flex: 0 1 34px;
		min-height: 24px;
	}

	a {
		position: relative;
		display: flex;
		flex: 1;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-2);
		padding: 0 10px 0 18px;
		color: var(--ink-muted);
		font-size: 0.9375rem;
		font-weight: 500;
		line-height: 1;
		text-decoration: none;
		transition:
			color var(--dur-hover) var(--ease),
			background-color var(--dur-hover) var(--ease);
	}

	a:hover {
		background: var(--second-tint);
		color: var(--ink);
	}

	a[aria-current] {
		color: var(--second-ink);
		font-weight: 700;
	}

	a:focus-visible {
		outline-offset: -3px;
	}

	.count {
		color: var(--ink-muted);
		font-size: var(--text-small);
		font-weight: 400;
		font-variant-numeric: tabular-nums;
	}

	.short,
	.bubble {
		display: none;
	}

	@media (max-width: 899px) {
		/* The strip does not cover the breadcrumbs */
		:global(main:has(.glossary) .page-bar) {
			padding-right: 20px;
		}

		.index {
			position: fixed;
			top: calc(var(--topbar-height) + var(--space-2));
			right: 2px;
			/* Above the Back to top button */
			bottom: 72px;
			z-index: 20;
			justify-content: center;
			max-height: none;
		}

		.title,
		.long,
		.count,
		.line::before,
		.line > :global(.marker) {
			display: none;
		}

		.short {
			display: block;
		}

		.line {
			flex: 0 1 auto;
			border: var(--border-card);
			border-radius: var(--radius);
			background: var(--surface);
			touch-action: none;
			user-select: none;
			-webkit-touch-callout: none;
		}

		li {
			flex-basis: 28px;
			min-height: 0;
		}

		.unit li {
			flex-basis: 40px;
		}

		a {
			justify-content: center;
			width: 26px;
			padding: 0;
			border-radius: var(--radius);
			color: var(--ink);
			font-size: 0.8125rem;
			font-weight: 600;
		}

		a[aria-current] {
			background: var(--second-strong);
			color: var(--on-strong);
		}

		.bubble {
			position: fixed;
			top: 40%;
			right: 48px;
			z-index: 21;
			display: grid;
			place-items: center;
			width: 72px;
			height: 72px;
			border-radius: var(--radius);
			background: var(--second-strong);
			color: var(--on-strong);
			font-family: var(--font-head);
			font-size: var(--text-page);
			font-weight: 700;
			pointer-events: none;
		}
	}
</style>
