<script lang="ts">
	/**
	 * Path-finding on a grid. Click or tap a cell to add or remove a wall, pick an
	 * algorithm and step through. Comparing algorithms on the same grid shows how
	 * many cells each one expands before it finds the goal.
	 */
	import Figure from '#lib/viz/core/Figure.svelte';
	import StepControls from '#lib/viz/core/StepControls.svelte';
	import Select from '#lib/viz/core/Select.svelte';
	import { Stepper } from '#lib/viz/core/stepper.svelte';
	import { RotateCcw } from '@lucide/svelte';
	import { algorithms, algorithmById, type AlgorithmId } from './algorithms';
	import { cellKey, gridProblem, parseGrid, sampleGrid } from './problems/grid';
	import type { SearchStep } from './types';

	interface Props {
		title?: string;
		rows?: string[];
		algorithm?: AlgorithmId;
		choices?: AlgorithmId[];
	}

	let {
		title = 'Path-finding on a grid',
		rows = sampleGrid,
		algorithm: algorithmProp = 'astar',
		choices = ['bfs', 'ucs', 'dfs', 'ids', 'greedy', 'astar']
	}: Props = $props();

	// svelte-ignore state_referenced_locally
	let algorithm = $state<string>(algorithmProp);
	const base = $derived(parseGrid(rows));
	let walls = $state(new Set<string>());
	let touched = $state(false);
	$effect(() => {
		if (!touched) walls = new Set(base.walls);
	});

	const grid = $derived({ ...base, walls });
	const info = $derived(algorithmById(algorithm as AlgorithmId));
	const result = $derived(info.run(gridProblem(grid), { goal: grid.goal }));
	const stepper = new Stepper<SearchStep>([]);
	$effect(() => {
		stepper.setSteps(result.steps);
	});
	const s = $derived(stepper.current ?? result.steps[0]);
	const frontierSet = $derived(new Set(s?.frontier.map((e) => e.key) ?? []));
	const exploredSet = $derived(new Set(s?.explored ?? []));
	const pathSet = $derived(new Set(s?.path ?? []));

	const options = $derived(
		algorithms.filter((a) => choices.includes(a.id)).map((a) => ({ value: a.id, label: a.name }))
	);

	function toggle(r: number, c: number) {
		const k = `${r},${c}`;
		if (k === cellKey(grid.start) || k === cellKey(grid.goal)) return;
		// A fresh copy is assigned to state below, which triggers the update
		// eslint-disable-next-line svelte/prefer-svelte-reactivity
		const next = new Set(walls);
		if (next.has(k)) next.delete(k);
		else next.add(k);
		touched = true;
		walls = next;
	}

	function resetWalls() {
		touched = false;
		walls = new Set(base.walls);
	}

	const stateOf = (k: string) =>
		pathSet.has(k)
			? 'path'
			: s?.expanded === k
				? 'current'
				: frontierSet.has(k)
					? 'frontier'
					: exploredSet.has(k)
						? 'explored'
						: '';
</script>

<Figure
	{title}
	summary={`${info.name} from S to G. Each move costs 1 and walls cannot be crossed. Tap a cell to add or remove a wall.`}
	onkeydown={stepper.onkeydown}
>
	{#snippet visual()}
		<div class="grid" role="group" aria-label={`Grid. ${s?.caption ?? ''}`}>
			{#each Array.from({ length: grid.rows }, (_, r) => r) as r (r)}
				<div class="row">
					{#each Array.from({ length: grid.cols }, (_, c) => c) as c (c)}
						{@const k = `${r},${c}`}
						{@const isStart = k === cellKey(grid.start)}
						{@const isGoal = k === cellKey(grid.goal)}
						<button
							type="button"
							class="cell {walls.has(k) ? 'wall' : stateOf(k)}"
							aria-label={isStart
								? 'Start'
								: isGoal
									? 'Goal'
									: walls.has(k)
										? `Wall at row ${r + 1}, column ${c + 1}`
										: `Row ${r + 1}, column ${c + 1}`}
							aria-pressed={walls.has(k)}
							onclick={() => toggle(r, c)}
						>
							{isStart ? 'S' : isGoal ? 'G' : ''}
						</button>
					{/each}
				</div>
			{/each}
		</div>
		<div class="legend" aria-hidden="true">
			<span><i class="key wall"></i>Wall</span>
			<span><i class="key current"></i>Being expanded</span>
			<span><i class="key frontier"></i>Frontier</span>
			<span><i class="key explored"></i>Explored</span>
			<span><i class="key path"></i>Path</span>
		</div>
	{/snippet}

	{#snippet controls()}
		<Select label="Algorithm" bind:value={algorithm} {options} />
		<StepControls {stepper} />
		<button type="button" class="btn quiet" onclick={resetWalls}>
			<RotateCcw size={16} aria-hidden="true" /> Reset walls
		</button>
	{/snippet}

	{#snippet results()}
		<p>
			<strong>Result:</strong>
			{result.outcome === 'found' ? `path of ${result.cost} moves.` : 'no path.'}
			<strong>Cells expanded:</strong>
			{result.expanded}. <strong>Largest frontier:</strong>
			{result.maxFrontier}.
		</p>
	{/snippet}

	{#snippet table()}
		<table>
			<thead><tr><th>Step</th><th>What happens</th><th>Frontier size</th></tr></thead>
			<tbody>
				{#each result.steps as row, i (i)}
					<tr><td>{i + 1}</td><td>{row.caption}</td><td>{row.frontier.length}</td></tr>
				{/each}
			</tbody>
		</table>
	{/snippet}
</Figure>

<style>
	.grid {
		display: grid;
		gap: 2px;
		justify-content: start;
		max-width: 100%;
		overflow-x: auto;
	}

	.row {
		display: flex;
		gap: 2px;
	}

	.cell {
		width: 36px;
		height: 36px;
		flex: 0 0 auto;
		border: var(--border-card);
		border-radius: var(--radius);
		background: var(--surface);
		color: var(--ink);
		font-weight: 600;
		cursor: pointer;
		padding: 0;
	}

	.cell.wall {
		border-color: var(--edge);
		background: var(--edge);
	}

	.cell.frontier {
		border: 2px dashed var(--second-ink);
		background: var(--second-tint);
	}

	.cell.current {
		border: 2px solid var(--ink);
		background: var(--second-strong);
		color: var(--on-strong);
	}

	.cell.explored {
		border-color: var(--first-ink);
		background: var(--first-tint);
	}

	.cell.path {
		border: 2px solid var(--ink);
		background: var(--first-strong);
		color: var(--on-strong);
	}

	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2) var(--space-4);
		margin-top: var(--space-2);
		font-size: var(--text-small);
		font-weight: 600;
	}

	.legend span {
		display: inline-flex;
		align-items: center;
		gap: var(--space-1);
	}

	.key {
		display: inline-block;
		width: 16px;
		height: 16px;
		border: 1px solid var(--ink-muted);
		border-radius: var(--radius);
		background: var(--surface);
	}

	.key.wall {
		background: var(--edge);
	}

	.key.current {
		border: 2px solid var(--ink);
		background: var(--second-strong);
	}

	.key.frontier {
		border: 2px dashed var(--second-ink);
		background: var(--second-tint);
	}

	.key.explored {
		border-color: var(--first-ink);
		background: var(--first-tint);
	}

	.key.path {
		border: 2px solid var(--ink);
		background: var(--first-strong);
	}
</style>
