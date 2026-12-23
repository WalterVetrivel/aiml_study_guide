<script lang="ts">
	/** Forward chaining on the notes' two rules: each pass adds the facts found in the last one. */
	import Figure from '#lib/viz/core/Figure.svelte';
	import StepControls from '#lib/viz/core/StepControls.svelte';
	import { Stepper, type Step } from '#lib/viz/core/stepper.svelte';

	interface ChainStep extends Step {
		facts: string[];
		/** Index of the rule that fires in this step */
		rule?: number;
	}

	const rules = [
		{ from: 'A', to: 'B' },
		{ from: 'B', to: 'C' }
	];
	const steps: ChainStep[] = [
		{ caption: 'Start. The only fact is A.', facts: ['A'] },
		{
			caption: 'Pass 1: A is a fact, so the rule “if A then B” works. Add B to the facts.',
			facts: ['A', 'B'],
			rule: 0
		},
		{
			caption: 'Pass 2: B is now a fact, so the rule “if B then C” works. Add C to the facts.',
			facts: ['A', 'B', 'C'],
			rule: 1
		},
		{ caption: 'Pass 3: there are no new facts, so stop.', facts: ['A', 'B', 'C'] }
	];
	const stepper = new Stepper<ChainStep>(steps);
	const s = $derived(stepper.current);
</script>

<Figure
	title="Forward chaining step by step"
	summary="Each pass applies the rules to all the facts known so far. It stops when a pass finds nothing new."
	onkeydown={stepper.onkeydown}
>
	{#snippet visual()}
		<p class="head">Facts</p>
		<ul class="row">
			{#each ['A', 'B', 'C'] as f (f)}
				<li class="fact" class:known={s.facts.includes(f)}>
					{s.facts.includes(f) ? f : '?'}
				</li>
			{/each}
		</ul>
		<p class="head">Rules</p>
		<ul class="row">
			{#each rules as r, i (r.to)}
				<li class="rule" class:fires={s.rule === i}>
					If {r.from} then {r.to}{s.rule === i ? ' (used now)' : ''}
				</li>
			{/each}
		</ul>
	{/snippet}
	{#snippet controls()}
		<StepControls {stepper} />
	{/snippet}
	{#snippet table()}
		<table>
			<thead><tr><th>Step</th><th>What happens</th><th>Facts</th></tr></thead>
			<tbody>
				{#each steps as row, i (i)}
					<tr><td>{i + 1}</td><td>{row.caption}</td><td>{row.facts.join(', ')}</td></tr>
				{/each}
			</tbody>
		</table>
	{/snippet}
</Figure>

<style>
	.head {
		font-weight: 600;
		margin-bottom: var(--space-2);
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-3);
		list-style: none;
		margin: 0 0 var(--space-5);
		padding: 0;
	}

	.row li {
		margin: 0;
	}

	.fact,
	.rule {
		border: var(--border-control);
		border-radius: var(--radius);
		background: var(--surface);
		padding: var(--space-2) var(--space-4);
		font-weight: 600;
	}

	.fact {
		min-width: 3.5rem;
		text-align: center;
		font-size: var(--text-sub);
		border-style: dashed;
	}

	.fact.known {
		border: 1px solid var(--first-ink);
		background: var(--first-tint);
	}

	.rule.fires {
		border-color: var(--button-on-edge);
		background: var(--button-on);
		color: var(--on-strong);
	}
</style>
