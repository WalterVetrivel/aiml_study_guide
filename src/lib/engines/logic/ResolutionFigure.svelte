<script lang="ts">
	/**
	 * Resolution refutation, step by step: the KB and the negated query become
	 * clauses, and pairs of clauses are resolved until the empty clause appears.
	 */
	import Figure from '#lib/viz/core/Figure.svelte';
	import StepControls from '#lib/viz/core/StepControls.svelte';
	import { Stepper } from '#lib/viz/core/stepper.svelte';
	import { parse } from './formula';
	import { resolution, showClause, wumpusKb, type ResolutionStep } from './propositional';

	interface Props {
		title?: string;
		kb?: string[];
		query?: string;
	}

	let { title = 'Proof by resolution', kb = wumpusKb, query = '¬P12' }: Props = $props();
	const run = $derived(resolution(kb.map(parse), parse(query)));
	const stepper = new Stepper<ResolutionStep>([]);
	$effect(() => {
		stepper.setSteps(run.steps);
	});
	const s = $derived(stepper.current ?? run.steps[0]);
</script>

<Figure
	{title}
	summary={`Knowledge base: ${kb.join('; ')}. Goal: ${query}. Each new clause is the resolvent of the two highlighted clauses.`}
	onkeydown={stepper.onkeydown}
>
	{#snippet visual()}
		<ol class="clauses">
			{#each s?.clauses ?? [] as c, i (i)}
				<li
					class:parent={s?.parents?.includes(i)}
					class:added={s?.added === i}
					class:empty={c.length === 0}
				>
					<span class="num">{i + 1}</span>{showClause(c)}
				</li>
			{/each}
		</ol>
	{/snippet}
	{#snippet controls()}
		<StepControls {stepper} />
	{/snippet}
	{#snippet results()}
		<p>
			<strong>Result:</strong>
			{run.proved
				? `proved: the KB entails ${query}`
				: `not proved: the KB does not entail ${query}`}.
		</p>
	{/snippet}
	{#snippet table()}
		<ol>
			{#each run.steps as row, i (i)}<li>{row.caption}</li>{/each}
		</ol>
	{/snippet}
</Figure>

<style>
	.clauses {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
		gap: var(--space-2);
		font-family: var(--font-mono);
		font-size: var(--text-small);
	}

	.clauses li {
		display: flex;
		gap: var(--space-2);
		align-items: center;
		padding: var(--space-1) var(--space-2);
		border: var(--border-card);
		border-radius: var(--radius);
		background: var(--surface);
	}

	.num {
		font-weight: 600;
		min-width: 2ch;
	}

	.clauses li.parent {
		border: 1px solid var(--line-second);
		background: var(--second-tint);
	}

	.clauses li.added {
		border: 1px solid var(--line-first);
		background: var(--first-tint);
	}

	.clauses li.empty {
		font-weight: 600;
	}
</style>
