<script lang="ts">
	/** One labelled part of the sample outline of a 16-mark question */
	import type { Snippet } from 'svelte';
	import { BookOpen, Lightbulb, ListOrdered, Pencil, Sigma } from '@lucide/svelte';

	interface Props {
		kind: 'definitions' | 'cover' | 'formulas' | 'diagrams' | 'examples';
		children: Snippet;
	}

	let { kind, children }: Props = $props();

	const config = {
		definitions: { label: 'Key definitions', icon: BookOpen },
		cover: { label: 'Sub-topics to cover', icon: ListOrdered },
		formulas: { label: 'Formulas to include', icon: Sigma },
		diagrams: { label: 'Diagrams to draw', icon: Pencil },
		examples: { label: 'Examples to give', icon: Lightbulb }
	} as const;
	const c = $derived(config[kind]);
</script>

<div class="part">
	<p class="label"><c.icon size={18} aria-hidden="true" /> {c.label}</p>
	{@render children()}
</div>

<style>
	.part {
		padding-top: var(--space-3);
		border-top: var(--border);
	}

	.label {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		margin-bottom: var(--space-2);
		font-weight: 700;
	}

	.label :global(svg) {
		flex: none;
		color: var(--accent-ink);
	}

	.part :global(li + li) {
		margin-top: var(--space-2);
	}

	.part > :global(:last-child) {
		margin-bottom: 0;
	}
</style>
