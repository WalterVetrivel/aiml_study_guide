<script lang="ts">
	/** One question about what just happened. The first answer counts, and the reason follows. */
	import { tick } from 'svelte';
	import { ArrowRight, CircleCheck, CircleX } from '@lucide/svelte';
	import { progress } from '#lib/stores/games.svelte';
	import type { Puzzle } from '../types';

	interface Props {
		puzzle: Puzzle;
		number: number;
		count: number;
		onnext: (right: boolean) => void;
	}

	let { puzzle, number, count, onnext }: Props = $props();
	// The levels often list the right answer first, so the order is new each time
	// svelte-ignore state_referenced_locally
	const order = puzzle.options
		.map((option, i) => ({ option, i, at: Math.random() }))
		.sort((a, b) => a.at - b.at);
	let chosen = $state<number>();
	let next = $state<HTMLButtonElement>();
	const right = $derived(chosen === puzzle.answer);
	const uid = $props.id();

	function answer(i: number) {
		if (chosen !== undefined) return;
		chosen = i;
		progress.play(right ? 'right' : 'wrong');
		void tick().then(() => next?.focus({ preventScroll: true }));
	}

	const focus = (node: HTMLElement) => node.focus({ preventScroll: true });
</script>

<div class="puzzle" role="group" aria-labelledby={`${uid}-q`}>
	<h2 id={`${uid}-q`} tabindex="-1" {@attach focus}>
		<span class="count">Puzzle{count > 1 ? ` ${number} of ${count}` : ''}</span>
		{puzzle.question}
	</h2>
	<div class="options">
		{#each order as { option, i } (option)}
			{@const shown = chosen !== undefined && (i === puzzle.answer || i === chosen)}
			<button
				type="button"
				class={['btn', shown && (i === puzzle.answer ? 'right' : 'wrong')]}
				aria-disabled={chosen !== undefined}
				onclick={() => answer(i)}
			>
				<span class="text">{option}</span>
				{#if shown}
					{#if i === puzzle.answer}
						<CircleCheck size={20} aria-hidden="true" /><span class="visually-hidden">Right</span>
					{:else}
						<CircleX size={20} aria-hidden="true" /><span class="visually-hidden">Wrong</span>
					{/if}
				{/if}
			</button>
		{/each}
	</div>
	<div role="status">
		{#if chosen !== undefined}
			<p class={['why', { bad: !right }]}>
				<strong>{right ? 'Right.' : 'Not quite.'}</strong>
				{puzzle.why}
			</p>
		{/if}
	</div>
	{#if chosen !== undefined}
		<button type="button" class="btn primary" bind:this={next} onclick={() => onnext(right)}>
			{number < count ? 'Next puzzle' : 'See your result'}
			<ArrowRight size={18} aria-hidden="true" />
		</button>
	{/if}
</div>

<style>
	.puzzle,
	.options {
		display: grid;
		gap: var(--space-3);
	}
	.options {
		gap: var(--space-2);
	}
	h2 {
		margin: 0;
		font-size: var(--text-sub);
	}
	h2:focus:not(:focus-visible) {
		outline: none;
	}
	.count {
		display: block;
		color: var(--ink-muted);
		font-family: var(--font-sans);
		font-size: var(--text-small);
		font-weight: 500;
	}
	.options .btn {
		justify-content: space-between;
		text-align: left;
	}
	.options .btn[aria-disabled='true'] {
		cursor: default;
	}
	.options .right,
	.options .right:hover {
		border-color: var(--line-correct);
		background: var(--correct-tint);
		color: var(--ink);
		opacity: 1;
	}
	.options .wrong,
	.options .wrong:hover {
		border-color: var(--line-incorrect);
		background: var(--incorrect-tint);
		color: var(--ink);
		opacity: 1;
	}
	.why {
		margin: 0;
		padding: var(--space-3);
		border-radius: var(--radius);
		background: var(--correct-tint);
	}
	.why.bad {
		background: var(--incorrect-tint);
	}
	.puzzle > .btn {
		justify-content: center;
	}
</style>
