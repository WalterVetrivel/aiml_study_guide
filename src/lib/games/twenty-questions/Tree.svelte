<script lang="ts">
	/** The decision tree so far, as a list inside a list */
	import Self from './Tree.svelte';
	import { classOf, nameOf, pure, questions, type Node, type Target } from './rules';

	let { node, now, target }: { node: Node; now?: Node; target: Target } = $props();
</script>

{#if node.question}
	<strong>{questions[node.question]}</strong>
	<ul>
		{#each node.branches as branch (branch.answer)}
			<li>
				<span class="answer">{branch.answer}</span>
				<Self node={branch.node} {now} {target} />
			</li>
		{/each}
	</ul>
{:else if pure(node.animals, target)}
	<span class="leaf">{classOf(node.animals[0], target)}</span>
{:else}
	<span class={{ now: node === now }}>{node.animals.map(nameOf).join(', ')}</span>
{/if}

<style>
	ul {
		display: grid;
		gap: 2px;
		margin: 2px 0 0;
		padding: 0 0 0 var(--space-3);
		list-style: none;
	}
	.answer {
		display: inline-block;
		min-width: 2.2em;
		color: var(--ink-muted);
	}
	.leaf {
		color: var(--correct);
		font-weight: 700;
	}
	.now {
		padding: 0 var(--space-1);
		border-radius: var(--radius);
		background: var(--second-tint);
	}
</style>
