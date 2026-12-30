<script lang="ts">
	/** The animal cards. A card shows the answer to the chosen question, and leaves when it no longer fits. */
	import { Check } from '@lucide/svelte';
	import Animal from '../art/Animal.svelte';
	import type { AnimalName } from '../types';
	import { answer, classOf, nameOf, type Question, type Target } from './rules';

	interface Props {
		animals: AnimalName[];
		/** The animals that the next question is about */
		left: AnimalName[];
		/** Animals that are sorted into a pure leaf */
		done?: AnimalName[];
		target: Target;
		question?: Question;
		label: string;
	}

	let { animals, left, done = [], target, question, label }: Props = $props();
</script>

<div role="img" aria-label={label}>
	{#each animals as animal (animal)}
		{@const here = left.includes(animal)}
		<div class={['one', { out: !here && !done.includes(animal), done: done.includes(animal) }]}>
			{#if here && question}
				{@const says = answer(animal, question)}
				<span class={['says', { no: says === 'No' }]}>{says}</span>
			{/if}
			{#if done.includes(animal)}
				<span class="says right"><Check size={16} aria-hidden="true" /></span>
			{/if}
			<svg viewBox="-50 -44 100 88" focusable="false"><Animal name={animal} /></svg>
			<span class="name">{nameOf(animal)}</span>
			{#if target !== 'name'}<span class="class">{classOf(animal, target)}</span>{/if}
		</div>
	{/each}
</div>

<style>
	[role='img'] {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: var(--space-2);
	}
	.one {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		justify-items: center;
		align-content: start;
		padding: var(--space-1) 2px;
		border: 1px solid var(--edge);
		border-radius: var(--radius);
		background: var(--second-tint);
		font-size: var(--text-small);
		line-height: 1.15;
		text-align: center;
	}
	svg {
		display: block;
		width: 100%;
		height: clamp(32px, 5.2dvh, 88px);
	}
	.name {
		overflow: hidden;
		max-width: 100%;
		font-weight: 700;
	}
	.says {
		position: absolute;
		top: -1px;
		right: -1px;
		min-width: 24px;
		padding: 2px 5px;
		border-radius: var(--radius);
		background: var(--first-strong);
		color: var(--on-strong);
		font-weight: 700;
	}
	.no {
		background: var(--ink);
		color: var(--surface);
	}
	.right {
		display: grid;
		place-items: center;
		background: var(--correct-strong);
	}
	.out {
		border-style: dashed;
		background: var(--surface-muted);
	}
	.out svg {
		opacity: 0.25;
	}
	.out .name,
	.out .class {
		color: var(--ink-muted);
		font-weight: 400;
	}
	.done {
		background: var(--correct-tint);
	}
	@media (min-width: 900px) {
		svg {
			height: clamp(44px, 9dvh, 100px);
		}
	}
</style>
