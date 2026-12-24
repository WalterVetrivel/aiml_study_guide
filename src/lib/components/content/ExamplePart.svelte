<script lang="ts">
	/**
	 * One labelled part of a worked example. Every example has a question, a
	 * method, its steps and an answer, and a derivation where a formula needs one.
	 */
	import type { Snippet } from 'svelte';
	import {
		CheckCheck,
		CircleCheck,
		CircleQuestionMark,
		ListOrdered,
		Route,
		Sigma
	} from '@lucide/svelte';

	interface Props {
		kind: 'question' | 'method' | 'derivation' | 'steps' | 'check' | 'answer';
		children: Snippet;
	}

	let { kind, children }: Props = $props();

	const config = {
		question: { label: 'Question', icon: CircleQuestionMark },
		method: { label: 'Method', icon: Route },
		derivation: { label: 'Derivation', icon: Sigma },
		steps: { label: 'Steps', icon: ListOrdered },
		check: { label: 'Check', icon: CheckCheck },
		answer: { label: 'Answer', icon: CircleCheck }
	} as const;
	const c = $derived(config[kind]);
</script>

<div class="part {kind}">
	<p class="label"><c.icon size={18} aria-hidden="true" /> {c.label}</p>
	{@render children()}
</div>

<style>
	.part > :global(* + *) {
		margin-top: var(--space-3);
	}

	.label {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		font-weight: 700;
	}

	.label :global(svg) {
		flex: none;
		color: var(--accent-ink);
	}

	.part > .label + :global(*) {
		margin-top: var(--space-1);
	}

	.question,
	.answer {
		padding: var(--space-3) var(--space-4) var(--space-4);
		border: var(--border-card);
		border-radius: var(--radius);
	}

	.part > :global(:last-child) {
		margin-bottom: 0;
	}

	.question {
		background: var(--second-tint);
	}

	.question .label :global(svg) {
		color: var(--second-ink);
	}

	.answer {
		background: var(--correct-tint);
	}

	.answer .label :global(svg) {
		color: var(--correct);
	}
</style>
