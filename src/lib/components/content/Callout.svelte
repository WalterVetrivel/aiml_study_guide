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
		border: var(--border);
		background: var(--surface);
		padding: var(--space-4);
		box-shadow: var(--shadow-button);
	}

	.label {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2);
		margin: calc(var(--space-4) * -1) calc(var(--space-4) * -1) var(--space-3);
		padding: var(--space-1) var(--space-4);
		border-bottom: var(--border);
		font-weight: 800;
		font-variant-caps: all-small-caps;
		letter-spacing: 0.05em;
		font-size: 1.05rem;
	}

	.title {
		font-variant-caps: normal;
		letter-spacing: 0;
		font-weight: 700;
		font-size: var(--text-body);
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

	.definition .label {
		background: var(--ink);
		color: var(--paper);
	}

	.example {
		background: var(--tint-example);
	}
	.example .label {
		background: var(--unit-3);
		color: var(--on-block);
	}

	.draw .label {
		background: var(--surface-muted);
	}

	.remember {
		background: var(--tint-remember);
	}
	.remember .label {
		background: var(--unit-1);
		color: var(--on-block);
	}

	.going-further {
		background: var(--surface-muted);
		box-shadow: none;
	}
	.going-further .label {
		color: var(--ink-muted);
	}

	.in-short .label {
		background: var(--accent);
		color: var(--on-block);
	}

	.disclaimer {
		box-shadow: none;
		border-style: dashed;
	}
	.disclaimer .label {
		border-bottom-style: dashed;
	}
</style>
