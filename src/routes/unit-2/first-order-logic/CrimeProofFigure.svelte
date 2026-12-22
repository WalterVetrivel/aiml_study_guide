<script lang="ts">
	/** The Colonel West proof, built from the given facts up to the goal by forward chaining. */
	import Figure from '#lib/viz/core/Figure.svelte';
	import StepControls from '#lib/viz/core/StepControls.svelte';
	import { Stepper } from '#lib/viz/core/stepper.svelte';
	import TreeView, { type TreeViewNode } from '#lib/engines/tree/TreeView.svelte';
	import { proofNodes, proofSteps, type ProofStep } from './proof';

	const stepper = new Stepper<ProofStep>(proofSteps);
	const s = $derived(stepper.current);
	const nodes = $derived<TreeViewNode[]>(
		proofNodes.map((n) => ({
			...n,
			// Two short lines keep the boxes narrow: the predicate, then its arguments
			label: n.label.slice(0, n.label.indexOf('(')),
			note: n.label.slice(n.label.indexOf('(')),
			shape: 'box',
			state: s.proved === n.id ? 'frontier' : s.known.includes(n.id) ? 'explored' : 'pruned'
		}))
	);
</script>

<Figure
	title="Proving that Colonel West is a criminal"
	summary="Solid boxes are known to be true. Dashed boxes are not proved yet. The box with the thick border is proved in this step."
	onkeydown={stepper.onkeydown}
>
	{#snippet visual()}
		<!-- The tree is wide, so it scrolls sideways on small screens -->
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<div class="scroll" tabindex="0" role="group" aria-label="Proof tree">
			<div class="tree">
				<TreeView
					{nodes}
					label={`Proof tree. ${s.caption}`}
					spacing={130}
					level={92}
					nodeSize={23}
					boxWidth={120}
					maxScale={1}
				/>
			</div>
		</div>
		<StepControls {stepper} />
	{/snippet}
	{#snippet table()}
		<ol>
			{#each proofSteps as row, i (i)}<li>{row.caption}</li>{/each}
		</ol>
	{/snippet}
</Figure>

<style>
	.scroll {
		overflow-x: auto;
		margin-bottom: var(--space-4);
	}

	.tree {
		min-width: 560px;
	}
</style>
