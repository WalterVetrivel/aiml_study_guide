<script lang="ts">
	/**
	 * Constraint satisfaction, step by step: map colouring on the constraint graph,
	 * or n-queens on a board. Choose backtracking (with variable and value ordering,
	 * inference and backjumping) or AC-3, and watch domains shrink.
	 */
	import Figure from '#lib/viz/core/Figure.svelte';
	import StepControls from '#lib/viz/core/StepControls.svelte';
	import Select from '#lib/viz/core/Select.svelte';
	import { Stepper } from '#lib/viz/core/stepper.svelte';
	import { ac3, australia, australiaLayout, backtrackingSearch, queens, type CspStep } from './csp';

	interface Props {
		title?: string;
		problem?: 'australia' | 'queens4' | 'queens8';
		algorithm?: 'backtracking' | 'ac3';
	}

	let {
		title = 'Constraint satisfaction',
		problem: problemProp = 'australia',
		algorithm: algProp = 'backtracking'
	}: Props = $props();

	// svelte-ignore state_referenced_locally
	let problem = $state<string>(problemProp);
	// svelte-ignore state_referenced_locally
	let algorithm = $state<string>(algProp);
	let variableOrder = $state('static');
	let valueOrder = $state('static');
	let inference = $state('none');
	let jumping = $state('chronological');

	const csp = $derived(
		problem === 'australia' ? australia() : queens(problem === 'queens4' ? 4 : 8)
	);
	const run = $derived(
		algorithm === 'ac3'
			? ac3(csp)
			: backtrackingSearch(csp, {
					variableOrder: variableOrder as 'static',
					valueOrder: valueOrder as 'static',
					inference: jumping === 'backjumping' ? 'none' : (inference as 'none'),
					backjumping: jumping === 'backjumping'
				})
	);
	const stepper = new Stepper<CspStep>([]);
	$effect(() => {
		stepper.setSteps(run.steps);
	});
	const s = $derived(stepper.current ?? run.steps[0]);

	const colourCode: Record<string, string> = { red: 'R', green: 'G', blue: 'B' };
	const n = $derived(problem === 'queens4' ? 4 : 8);
	const edges = $derived(
		problem === 'australia'
			? csp.variables.flatMap((a) =>
					csp.neighbours[a].filter((b) => a < b).map((b) => [a, b] as [string, string])
				)
			: []
	);
	const onArc = (a: string, b: string) =>
		!!s?.arc && ((s.arc[0] === a && s.arc[1] === b) || (s.arc[0] === b && s.arc[1] === a));
</script>

<Figure
	{title}
	summary={problem === 'australia'
		? 'Colour each region of Australia red, green or blue so that no two neighbours share a colour. Each node lists the values still in its domain.'
		: `Place ${n} queens so that none attacks another. Variable Qi is the row of the queen in column i. A cross marks a row removed from a column's domain.`}
	onkeydown={stepper.onkeydown}
>
	{#snippet visual()}
		{#if problem === 'australia'}
			<svg
				class="graph"
				viewBox="20 30 420 370"
				role="img"
				aria-label={`Constraint graph. ${s?.caption ?? ''}`}
			>
				{#each edges as [a, b] (a + b)}
					{@const p = australiaLayout[a]}
					{@const q = australiaLayout[b]}
					<line class="edge" class:arc={onArc(a, b)} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} />
				{/each}
				{#each csp.variables as v (v)}
					{@const [x, y] = australiaLayout[v]}
					{@const val = s?.assignment[v]}
					{@const dom = s?.domains[v] ?? []}
					<g
						class="var {val ?? ''}"
						class:current={s?.current === v}
						class:empty={dom.length === 0}
						transform={`translate(${x},${y})`}
					>
						<circle r="26" />
						<text class="vname" dy="0.35em" text-anchor="middle">{v}</text>
						<g transform="translate(0,40)">
							{#each ['red', 'green', 'blue'] as c, i (c)}
								<g
									transform={`translate(${(i - 1) * 22},0)`}
									class="chip {c}"
									class:gone={!dom.includes(c)}
								>
									<rect x="-9" y="-9" width="18" height="18" />
									<text dy="0.35em" text-anchor="middle">{colourCode[c]}</text>
								</g>
							{/each}
						</g>
					</g>
				{/each}
			</svg>
		{:else}
			<div class="board n{n}" role="img" aria-label={`Board. ${s?.caption ?? ''}`}>
				{#each Array.from({ length: n }, (_, r) => n - r) as row (row)}
					{#each csp.variables as v, c (v)}
						{@const placed = s?.assignment[v] === String(row)}
						{@const inDomain = s?.domains[v]?.includes(String(row))}
						<div class="sq" class:dark={(row + c) % 2 === 0} class:current={s?.current === v}>
							{#if placed}<span class="queen" aria-hidden="true">♛</span>{:else if !inDomain}<span
									class="x"
									aria-hidden="true"
								>
									×
								</span>{/if}
						</div>
					{/each}
				{/each}
			</div>
		{/if}
	{/snippet}
	{#snippet controls()}
		<Select
			label="Problem"
			bind:value={problem}
			options={[
				{ value: 'australia', label: 'Map colouring (Australia)' },
				{ value: 'queens4', label: '4-queens' },
				{ value: 'queens8', label: '8-queens' }
			]}
		/>
		<Select
			label="Algorithm"
			bind:value={algorithm}
			options={[
				{ value: 'backtracking', label: 'Backtracking search' },
				{ value: 'ac3', label: 'AC-3 (arc consistency)' }
			]}
		/>
		{#if algorithm === 'backtracking'}
			<Select
				label="Variable order"
				bind:value={variableOrder}
				options={[
					{ value: 'static', label: 'Fixed order' },
					{ value: 'mrv', label: 'Minimum remaining values (MRV)' },
					{ value: 'mrv-degree', label: 'MRV, then degree heuristic' }
				]}
			/>
			<Select
				label="Value order"
				bind:value={valueOrder}
				options={[
					{ value: 'static', label: 'Fixed order' },
					{ value: 'lcv', label: 'Least-constraining value' }
				]}
			/>
			<Select
				label="When stuck"
				bind:value={jumping}
				options={[
					{ value: 'chronological', label: 'Chronological backtracking' },
					{ value: 'backjumping', label: 'Conflict-directed backjumping' }
				]}
			/>
			{#if jumping === 'chronological'}
				<Select
					label="Inference"
					bind:value={inference}
					options={[
						{ value: 'none', label: 'None' },
						{ value: 'forward-checking', label: 'Forward checking' },
						{ value: 'mac', label: 'Maintaining arc consistency (MAC)' }
					]}
				/>
			{/if}
		{/if}
		<StepControls {stepper} />
	{/snippet}
	{#snippet results()}
		<p>
			{#if 'solution' in run}
				<strong>Result:</strong>
				{run.solution ? 'solution found' : 'no solution'}.
				<strong>Values tried:</strong>
				{run.assignments}. <strong>Backtracks:</strong>
				{run.backtracks}.
			{:else}
				<strong>Result:</strong>
				{run.consistent ? 'arc consistent' : 'inconsistent (a domain became empty)'}.
				<strong>Arcs revised:</strong>
				{run.revisions}.
			{/if}
		</p>
	{/snippet}
	{#snippet table()}
		<table>
			<thead><tr><th>Step</th><th>What happens</th><th>Assignment</th></tr></thead>
			<tbody>
				{#each run.steps as row, i (i)}
					<tr>
						<td>{i + 1}</td><td>{row.caption}</td>
						<td>
							{Object.entries(row.assignment)
								.map(([k, v]) => `${k}=${v}`)
								.join(', ') || 'none'}
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	{/snippet}
</Figure>

<style>
	.graph {
		display: block;
		width: 100%;
		max-width: 560px;
		height: auto;
		margin: 0 auto;
		font-family: var(--font-sans);
	}

	.edge {
		stroke: var(--ink);
		stroke-width: 3;
	}

	.edge.arc {
		stroke-width: 8;
	}

	.var circle {
		fill: var(--surface);
		stroke: var(--ink);
		stroke-width: 3;
	}

	.var.current circle {
		stroke-width: 7;
	}

	.var.empty circle {
		stroke-dasharray: 6 4;
	}

	.var.red circle,
	.chip.red rect {
		fill: var(--unit-2);
	}

	.var.green circle,
	.chip.green rect {
		fill: var(--unit-4);
	}

	.var.blue circle,
	.chip.blue rect {
		fill: var(--unit-3);
	}

	.vname {
		font-weight: 900;
		font-size: 15px;
		fill: var(--ink);
	}

	.var.red .vname,
	.var.green .vname,
	.var.blue .vname {
		fill: var(--on-block);
	}

	.chip rect {
		stroke: var(--ink);
		stroke-width: 2;
	}

	.chip text {
		font-size: 11px;
		font-weight: 800;
		fill: var(--on-block);
	}

	.chip.gone rect {
		fill: var(--surface);
		stroke-dasharray: 3 2;
	}

	.chip.gone text {
		fill: var(--ink-muted);
		text-decoration: line-through;
	}

	.board {
		display: grid;
		grid-template-columns: repeat(8, minmax(0, 1fr));
		width: min(100%, 420px);
		aspect-ratio: 1;
		margin: 0 auto;
		border: var(--border);
	}

	.board.n4 {
		grid-template-columns: repeat(4, minmax(0, 1fr));
	}

	.sq {
		display: grid;
		place-items: center;
		background: var(--surface);
		font-size: clamp(16px, 4vw, 30px);
		line-height: 1;
	}

	.sq.dark {
		background: var(--surface-muted);
	}

	.sq.current {
		box-shadow: inset 0 0 0 3px var(--accent);
	}

	.queen {
		color: var(--ink);
	}

	.x {
		color: var(--ink-muted);
		font-size: 0.7em;
	}
</style>
