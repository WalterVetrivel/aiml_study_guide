<script lang="ts">
	/**
	 * The 4-queens search tree of partial assignments, built one step at a time,
	 * with plain backtracking or with forward checking. The board shows the
	 * current partial assignment and, with forward checking, the pruned values.
	 */
	import Figure from '#lib/viz/core/Figure.svelte';
	import StepControls from '#lib/viz/core/StepControls.svelte';
	import Select from '#lib/viz/core/Select.svelte';
	import { Stepper, type Step } from '#lib/viz/core/stepper.svelte';
	import TreeView, { type TreeViewNode } from '#lib/engines/tree/TreeView.svelte';
	import { queensTree, type QueensStep } from './queensTree';

	interface Props {
		title?: string;
		mode?: 'bt' | 'fc';
	}

	let { title = 'The search tree for 4-queens', mode: modeProp = 'bt' }: Props = $props();

	// svelte-ignore state_referenced_locally
	let mode = $state<string>(modeProp);
	const n = 4;
	const run = $derived(queensTree(n, mode as 'bt' | 'fc'));
	const stepper = new Stepper<QueensStep & Step>([]);
	$effect(() => {
		stepper.setSteps(run.steps);
	});
	const s = $derived(stepper.current ?? run.steps[0]);
	const nodes = $derived<TreeViewNode[]>(s?.nodes ?? []);
	const rows = Array.from({ length: n }, (_, r) => n - r);
	const cols = Array.from({ length: n }, (_, c) => c);
</script>

<Figure
	{title}
	summary="Variable Qi is the row of the queen in column i, with domain 1 to 4; row 1 is at the bottom of the board. Each node of the tree is a partial assignment; its children give a value to the next variable. A dashed node is a dead end."
	onkeydown={stepper.onkeydown}
>
	{#snippet visual()}
		<div class="wrap">
			<div class="board" role="img" aria-label={`Board. ${s?.caption ?? ''}`}>
				{#each rows as row (row)}
					{#each cols as c (c)}
						{@const placed = s?.assignment[c] === row}
						{@const tried = s?.tried?.[0] === c && s.tried[1] === row}
						{@const removed =
							mode === 'fc' && s?.assignment[c] === undefined && !s?.domains[c]?.includes(row)}
						<div class="sq" class:dark={(row + c) % 2 === 0}>
							{#if placed}<span class="queen" aria-hidden="true">♛</span>{:else if tried}<span
									class="queen bad"
									aria-hidden="true"
								>
									♛
								</span>{:else if removed}<span class="x" aria-hidden="true">×</span>{/if}
						</div>
					{/each}
				{/each}
				<div class="labels" aria-hidden="true">
					{#each cols as c (c)}<span>Q{c + 1}</span>{/each}
				</div>
			</div>
			<div class="tree">
				<TreeView
					{nodes}
					label={`Search tree. ${s?.caption ?? ''}`}
					spacing={74}
					level={70}
					nodeSize={21}
					boxWidth={66}
					maxScale={1.3}
				/>
			</div>
		</div>
	{/snippet}

	{#snippet controls()}
		<Select
			label="Algorithm"
			bind:value={mode}
			options={[
				{ value: 'bt', label: 'Backtracking only' },
				{ value: 'fc', label: 'Backtracking with forward checking' }
			]}
		/>
		<StepControls {stepper} />
	{/snippet}

	{#snippet results()}
		<p>
			<strong>Solution:</strong>
			{run.solution.map((r, i) => `Q${i + 1} = ${r}`).join(', ')}.
			<strong>Values tried:</strong>
			{run.tried}. <strong>Nodes in the tree:</strong>
			{run.nodes}.
		</p>
	{/snippet}

	{#snippet table()}
		<table>
			<thead><tr><th>Step</th><th>What happens</th></tr></thead>
			<tbody>
				{#each run.steps as st, i (i)}
					<tr><td>{i + 1}</td><td>{st.caption}</td></tr>
				{/each}
			</tbody>
		</table>
	{/snippet}
</Figure>

<style>
	.wrap {
		display: grid;
		grid-template-columns: minmax(150px, 220px) minmax(0, 1fr);
		gap: var(--space-4);
		align-items: start;
	}

	@media (width < 640px) {
		.wrap {
			grid-template-columns: 1fr;
		}
	}

	.board {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		width: min(100%, 220px);
		margin: 0 auto;
		overflow: hidden;
		border: var(--border-control);
		border-radius: var(--radius);
	}

	.sq {
		display: grid;
		place-items: center;
		aspect-ratio: 1;
		background: var(--surface);
		font-size: 30px;
		line-height: 1;
	}

	.sq.dark {
		background: var(--first-tint);
	}

	.queen {
		color: var(--ink);
	}

	.queen.bad {
		color: var(--incorrect);
		text-decoration: line-through;
	}

	.x {
		color: var(--incorrect);
		font-size: 0.7em;
	}

	.labels {
		display: contents;
	}

	.labels span {
		padding-block: 2px;
		border-top: var(--border);
		font-size: var(--text-small);
		font-weight: 600;
		text-align: center;
	}

	.tree {
		overflow-x: auto;
	}
</style>
