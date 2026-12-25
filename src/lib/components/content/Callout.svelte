<script lang="ts">
	import type { Snippet } from 'svelte';
	import {
		BookOpen,
		Lightbulb,
		Pencil,
		Pin,
		Telescope,
		TriangleAlert,
		Sparkles
	} from '@lucide/svelte';

	export type CalloutType =
		'definition' | 'example' | 'draw' | 'remember' | 'going-further' | 'in-short' | 'disclaimer';

	interface Props {
		type: CalloutType;
		/** Overrides the default heading, for example the defined term */
		title?: string;
		children: Snippet;
	}

	let { type, title, children }: Props = $props();

	const config = {
		definition: { label: 'Definition', icon: BookOpen },
		example: { label: 'Example', icon: Lightbulb },
		draw: { label: 'Draw this', icon: Pencil },
		remember: { label: 'Remember', icon: Pin },
		'going-further': { label: 'Going further', icon: Telescope },
		'in-short': { label: 'In short', icon: Sparkles },
		disclaimer: { label: 'Study note', icon: TriangleAlert }
	} as const;

	const c = $derived(config[type]);
</script>

<aside class="callout {type}" aria-label={title ? `${c.label}: ${title}` : c.label}>
	<p class="label">
		<c.icon size={16} aria-hidden="true" />
		<span>{c.label}</span>
		{#if title}<span class="title">{title}</span>{/if}
	</p>
	<div class="body">
		{@render children()}
	</div>
</aside>

<style>
	.callout {
		/* A card inside a card is a little darker, see .card in base.css */
		--box: var(--inner-surface, var(--surface));
		padding: var(--space-3) var(--space-4) var(--space-4);
		border: var(--border-card);
		border-radius: var(--radius);
		background: var(--box);
	}

	.label {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-1) var(--space-2);
		margin-bottom: var(--space-2);
		font-weight: 600;
	}

	.label :global(svg) {
		flex: none;
		color: var(--box-icon, var(--ink-muted));
	}

	.title {
		font-weight: 500;
	}

	.title::before {
		content: '·';
		margin-right: var(--space-2);
	}

	.body > :global(* + *) {
		margin-top: var(--space-3);
	}

	.body :global(ul),
	.body :global(ol) {
		padding-left: var(--space-5);
		margin-bottom: 0;
	}

	.definition {
		--box: var(--first-tint);
		--box-icon: var(--first-ink);
	}

	.example {
		--box: var(--second-tint);
		--box-icon: var(--second-ink);
	}

	.remember {
		--box: var(--note);
		--box-icon: var(--first-ink);
	}
</style>
