<script lang="ts">
	/**
	 * Step through minimax or alpha-beta on a game tree. MAX nodes point up,
	 * MIN nodes point down, and terminal states are squares. With alpha-beta,
	 * each node shows its [α, β] window and pruned branches turn dashed.
	 */
	import Figure from '#lib/viz/core/Figure.svelte';
	import StepControls from '#lib/viz/core/StepControls.svelte';
	import Select from '#lib/viz/core/Select.svelte';
	import { Stepper } from '#lib/viz/core/stepper.svelte';
	import { mulberry32 } from '#lib/viz/core/random';
	import { Shuffle } from '@lucide/svelte';
	import TreeView, { type TreeViewNode } from '#lib/engines/tree/TreeView.svelte';
	import {
		alphaBeta,
		minimax,
		textbookTwoPly,
		threePly,
		notesThreePly,
		treeFromLeaves,
		type GameNode,
		type GameStep,
		type Ordering
	} from './gameTree';

	interface Props {
		title?: string;
		algorithm?: 'minimax' | 'alphabeta';
		tree?: 'textbook' | 'three-ply' | 'notes';
	}

	let {
		title = 'Minimax and alpha-beta pruning',
		algorithm: algProp = 'alphabeta',
		tree: treeProp = 'textbook'
	}: Props = $props();

	// svelte-ignore state_referenced_locally
	let algorithm = $state<string>(algProp);
	// svelte-ignore state_referenced_locally
	let treeName = $state<string>(treeProp);
	let ordering = $state<string>('given');
	let seed = $state(0);

	const root = $derived.by((): GameNode => {
		if (seed > 0) {
			const rand = mulberry32(seed);
			const leaves = Array.from(
				{ length: treeName === 'textbook' ? 9 : 8 },
				() => Math.floor(rand() * 20) - 2
			);
			return treeName === 'textbook' ? treeFromLeaves(leaves, 3) : treeFromLeaves(leaves, 2);
		}
		return treeName === 'textbook'
			? textbookTwoPly
			: treeName === 'notes'
				? notesThreePly
				: threePly;
	});
	const run = $derived(
		algorithm === 'minimax'
			? minimax(root, ordering as Ordering)
			: alphaBeta(root, ordering as Ordering)
	);
	const stepper = new Stepper<GameStep>([]);
	$effect(() => {
		stepper.setSteps(run.steps);
	});
	const s = $derived(stepper.current ?? run.steps[0]);

	const fmt = (x: number) => (x === Infinity ? '+∞' : x === -Infinity ? '−∞' : String(x));

	const nodes = $derived.by((): TreeViewNode[] => {
		const out: TreeViewNode[] = [];
		const walk = (n: GameNode, parent: string | null, depth: number) => {
			const leaf = !n.children?.length;
			const v = s?.values[n.id];
			const b = s?.bounds[n.id];
			let st = '';
			if (s?.pruned.includes(n.id)) st = 'pruned';
			else if (s?.current === n.id) st = 'current';
			else if (s?.best === n.id) st = 'path';
			else if (v !== undefined) st = 'explored';
			out.push({
				id: n.id,
				parent,
				label: leaf ? String(n.value) : v !== undefined ? fmt(v) : n.id,
				note:
					!leaf && algorithm === 'alphabeta' && b
						? `[${fmt(b[0])}, ${fmt(b[1])}]`
						: !leaf
							? n.id
							: undefined,
				edgeLabel: n.action,
				state: st,
				shape: leaf ? 'square' : depth % 2 === 0 ? 'triangle-up' : 'triangle-down'
			});
			n.children?.forEach((c) => walk(c, n.id, depth + 1));
		};
		walk(root, null, 0);
		return out;
	});
</script>

<Figure
	{title}
	summary="MAX (triangle pointing up) picks the highest value; MIN (triangle pointing down) picks the lowest. Values flow up from the terminal states. With alpha-beta, a branch is pruned as soon as it cannot change the decision at the root."
	onkeydown={stepper.onkeydown}
>
	{#snippet visual()}
		<TreeView
			{nodes}
			label={`Game tree. ${s?.caption ?? ''}`}
			spacing={56}
			level={96}
			nodeSize={20}
		/>
		<div class="legend" aria-hidden="true">
			<span>▲ MAX node</span><span>▼ MIN node</span><span>■ Terminal state</span><span class="dash">
				- - Pruned
			</span>
		</div>
	{/snippet}
	{#snippet controls()}
		<Select
			label="Algorithm"
			bind:value={algorithm}
			options={[
				{ value: 'minimax', label: 'Minimax' },
				{ value: 'alphabeta', label: 'Alpha-beta pruning' }
			]}
		/>
		<Select
			label="Game tree"
			bind:value={treeName}
			options={[
				{ value: 'textbook', label: 'Two-ply, branching 3' },
				{ value: 'three-ply', label: 'Three-ply, branching 2' },
				{ value: 'notes', label: 'Three-ply, from the notes' }
			]}
		/>
		<Select
			label="Move ordering"
			bind:value={ordering}
			options={[
				{ value: 'given', label: 'As drawn' },
				{ value: 'best-first', label: 'Best moves first' },
				{ value: 'worst-first', label: 'Worst moves first' }
			]}
		/>
		<button type="button" class="btn quiet" onclick={() => (seed = seed + 1)}>
			<Shuffle size={16} aria-hidden="true" /> New leaf values
		</button>
		<StepControls {stepper} />
	{/snippet}
	{#snippet results()}
		<p>
			<strong>Root value:</strong>
			{fmt(run.value)}. <strong>Best move:</strong>
			{run.bestMove}.
			<strong>Nodes examined:</strong>
			{run.examined}{#if algorithm === 'alphabeta'}; <strong>pruned:</strong>
				{run.pruned.length}{/if}.
		</p>
	{/snippet}
	{#snippet table()}
		<table>
			<thead><tr><th>Step</th><th>What happens</th></tr></thead>
			<tbody>
				{#each run.steps as row, i (i)}
					<tr><td>{i + 1}</td><td>{row.caption}</td></tr>
				{/each}
			</tbody>
		</table>
	{/snippet}
</Figure>

<style>
	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2) var(--space-4);
		margin-top: var(--space-2);
		font-size: var(--text-small);
		font-weight: 600;
	}

	.dash {
		color: var(--incorrect);
	}
</style>
