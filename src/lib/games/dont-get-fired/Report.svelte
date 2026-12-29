<script lang="ts">
	/** How the model did on the 20 new cases, and what that earned */
	import { Check, X } from '@lucide/svelte';
	import { EARNS, earned, lakh, LOSS, type Fit } from './rules';

	interface Props {
		hits: boolean[];
		cases: string;
		fit: Fit;
		text: string;
	}

	let { hits, cases, fit, text }: Props = $props();
	const right = $derived(hits.filter(Boolean).length);
</script>

<div class="report">
	<h2>Right for {right} of {hits.length} {cases}</h2>
	<ul role="img" aria-label={`${right} right and ${hits.length - right} wrong`}>
		<!-- eslint-disable-next-line svelte/require-each-key -- the cases have no names, and they never move -->
		{#each hits as hit}
			<li class={{ hit }}>
				{#if hit}<Check size={16} />{:else}<X size={16} />{/if}
			</li>
		{/each}
	</ul>
	<p>{text}</p>
	<p class={['money', { bad: fit === 'trap' }]}>
		{#if fit === 'trap'}
			The plan failed. You lose <strong>{lakh(LOSS)}</strong> and 1 trust.
		{:else}
			{right} right answers × ₹{EARNS[fit]},000 = <strong>{lakh(earned(fit, right))}</strong>
		{/if}
	</p>
</div>

<style>
	.report {
		display: grid;
		gap: var(--space-3);
	}
	h2,
	p {
		margin: 0;
	}
	h2 {
		font-size: var(--text-sub);
	}
	ul {
		display: grid;
		grid-template-columns: repeat(10, minmax(0, 1fr));
		gap: var(--space-1);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	li {
		display: grid;
		place-items: center;
		height: 24px;
		margin: 0;
		border: 1px solid var(--line-incorrect);
		border-radius: var(--radius);
		background: var(--incorrect-tint);
		color: var(--incorrect);
	}
	.hit {
		border-color: var(--line-correct);
		background: var(--correct-tint);
		color: var(--correct);
	}
	.money {
		padding: var(--space-2) var(--space-3);
		border-radius: var(--radius);
		background: var(--correct-tint);
	}
	.bad {
		background: var(--incorrect-tint);
	}
	@media (max-width: 899px) {
		p {
			font-size: var(--text-small);
		}
	}
</style>
