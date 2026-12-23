<script lang="ts">
	/**
	 * Demo of the figure frame and step-through controller: breadth-first
	 * order on a small graph. The real search engine comes with the search topics.
	 */
	import Figure from '#lib/viz/core/Figure.svelte';
	import StepControls from '#lib/viz/core/StepControls.svelte';
	import { Stepper, type Step } from '#lib/viz/core/stepper.svelte';

	const nodes = [
		{ id: 'A', x: 60, y: 120 },
		{ id: 'B', x: 180, y: 50 },
		{ id: 'C', x: 180, y: 190 },
		{ id: 'D', x: 300, y: 50 },
		{ id: 'E', x: 300, y: 190 },
		{ id: 'F', x: 420, y: 120 }
	];
	const edges = [
		['A', 'B'],
		['A', 'C'],
		['B', 'D'],
		['C', 'E'],
		['D', 'F'],
		['E', 'F']
	];

	interface BfsStep extends Step {
		current: string | null;
		frontier: string[];
		explored: string[];
	}

	const steps: BfsStep[] = [
		{ caption: 'Start: put A on the frontier.', current: null, frontier: ['A'], explored: [] },
		{
			caption: 'Expand A. Add its neighbours B and C to the back of the queue.',
			current: 'A',
			frontier: ['B', 'C'],
			explored: ['A']
		},
		{
			caption: 'Expand B, the oldest node. Add D.',
			current: 'B',
			frontier: ['C', 'D'],
			explored: ['A', 'B']
		},
		{ caption: 'Expand C. Add E.', current: 'C', frontier: ['D', 'E'], explored: ['A', 'B', 'C'] },
		{
			caption: 'Expand D. Add F, the goal.',
			current: 'D',
			frontier: ['E', 'F'],
			explored: ['A', 'B', 'C', 'D']
		},
		{
			caption: 'Expand E. F is already on the frontier, so nothing is added.',
			current: 'E',
			frontier: ['F'],
			explored: ['A', 'B', 'C', 'D', 'E']
		},
		{
			caption: 'Expand F. It is the goal, so the search stops.',
			current: 'F',
			frontier: [],
			explored: ['A', 'B', 'C', 'D', 'E', 'F']
		}
	];

	const stepper = new Stepper(steps);
	const s = $derived(stepper.current);
	const pos = new Map(nodes.map((n) => [n.id, n]));

	const state = (id: string) =>
		s.current === id
			? 'current'
			: s.frontier.includes(id)
				? 'frontier'
				: s.explored.includes(id)
					? 'explored'
					: 'unvisited';
</script>

<Figure
	title="Demo: breadth-first order on a small graph"
	summary="The figure shows which node is expanded at each step, the nodes waiting on the frontier, and the nodes already explored."
	onkeydown={stepper.onkeydown}
>
	{#snippet visual()}
		<svg class="chart graph" viewBox="0 0 480 240" role="img" aria-label={s.caption}>
			{#each edges as [a, b] (a + b)}
				{@const p = pos.get(a)!}
				{@const q = pos.get(b)!}
				<line class="edge" x1={p.x} y1={p.y} x2={q.x} y2={q.y} />
			{/each}
			{#each nodes as n (n.id)}
				{@const st = state(n.id)}
				<g class="node {st}" transform={`translate(${n.x},${n.y})`}>
					<circle r="24" />
					{#if st === 'explored'}<path class="tick" d="M8,-30 l5,5 l10,-10" />{/if}
					<text dy="0.35em" text-anchor="middle">{n.id}</text>
				</g>
			{/each}
		</svg>
		<div class="queue">
			<span class="label">Frontier (queue)</span>
			{#each s.frontier as id (id)}<span class="cell">{id}</span>{:else}<span class="empty">
					empty
				</span>{/each}
		</div>
	{/snippet}
	{#snippet controls()}
		<StepControls {stepper} />
	{/snippet}
	{#snippet table()}
		<table>
			<thead><tr><th>Step</th><th>Expanded</th><th>Frontier</th><th>Explored</th></tr></thead>
			<tbody>
				{#each steps as row, i (i)}
					<tr>
						<td>{i + 1}</td><td>{row.current ?? 'none'}</td><td>
							{row.frontier.join(', ') || 'empty'}
						</td><td>{row.explored.join(', ') || 'none'}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	{/snippet}
</Figure>

<style>
	.graph .edge {
		stroke: var(--ink-muted);
		stroke-width: 2;
	}

	.node circle {
		fill: var(--surface);
		stroke: var(--ink-muted);
		stroke-width: 2;
	}

	.node.frontier circle {
		fill: var(--second-tint);
		stroke: var(--second-ink);
		stroke-width: 2.5;
		stroke-dasharray: 5 3;
	}

	.node.current circle {
		fill: var(--second-strong);
		stroke: var(--ink);
		stroke-width: 4;
	}

	.node.current text {
		fill: var(--on-strong);
	}

	.node.explored circle {
		fill: var(--first-tint);
		stroke: var(--first-ink);
		stroke-width: 2;
	}

	.node text {
		font-weight: 600;
		font-size: 18px;
	}

	.tick {
		fill: none;
		stroke: var(--first-ink);
		stroke-width: 3;
	}

	.queue {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2);
		margin-top: var(--space-3);
		font-weight: 600;
	}

	.queue .label {
		font-size: var(--text-small);
		margin-right: var(--space-2);
	}

	.cell {
		display: grid;
		place-items: center;
		width: 36px;
		height: 36px;
		border: 2px dashed var(--second-ink);
		border-radius: var(--radius);
		background: var(--second-tint);
	}

	.empty {
		color: var(--ink-muted);
		font-weight: 400;
	}
</style>
