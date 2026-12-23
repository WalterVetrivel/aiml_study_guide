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
	import {
		ac3,
		australia,
		australiaLayout,
		backtrackingSearch,
		lessThanChain,
		lessThanLayout,
		queens,
		timetable,
		timetableLayout,
		type CSP,
		type CspStep
	} from './csp';

	type ProblemId = 'australia' | 'queens4' | 'queens8' | 'timetable' | 'chain';

	interface Props {
		title?: string;
		problem?: ProblemId;
		algorithm?: 'backtracking' | 'ac3';
		/** Limit the problem picker to these problems */
		choices?: ProblemId[];
		/** Starting settings for backtracking search */
		variableOrder?: 'static' | 'mrv' | 'mrv-degree';
		valueOrder?: 'static' | 'lcv';
		inference?: 'none' | 'forward-checking' | 'mac';
		jumping?: 'chronological' | 'backjumping';
	}

	let {
		title = 'Constraint satisfaction',
		problem: problemProp = 'australia',
		algorithm: algProp = 'backtracking',
		choices,
		variableOrder: varProp = 'static',
		valueOrder: valProp = 'static',
		inference: infProp = 'none',
		jumping: jumpProp = 'chronological'
	}: Props = $props();

	const problemOptions = [
		{ value: 'australia', label: 'Map colouring (Australia)' },
		{ value: 'timetable', label: 'Timetable scheduling' },
		{ value: 'chain', label: 'X < Y < Z' },
		{ value: 'queens4', label: '4-queens' },
		{ value: 'queens8', label: '8-queens' }
	].filter((o) => !choices || choices.includes(o.value as ProblemId));

	/** Problems drawn as a constraint graph, other than the coloured map */
	const graphProblems: Record<
		string,
		{
			make: () => CSP;
			layout: Record<string, [number, number]>;
			summary: string;
			values: string[];
			unit?: string;
		}
	> = {
		timetable: {
			make: timetable,
			layout: timetableLayout,
			values: ['9', '10', '11'],
			summary:
				'Give each class a time slot (9, 10 or 11). Linked classes share a teacher or students, so they need different slots. The AI lecture must come before the OS lab, and the ML teacher is busy at 9. Each node lists the slots still in its domain.'
		},
		chain: {
			make: lessThanChain,
			layout: lessThanLayout,
			values: ['1', '2', '3'],
			summary:
				'Three variables with domains 1, 2 and 3, and the constraints X < Y and Y < Z. Each node lists the values still in its domain.'
		}
	};

	// svelte-ignore state_referenced_locally
	let problem = $state<string>(problemProp);
	// svelte-ignore state_referenced_locally
	let algorithm = $state<string>(algProp);
	// svelte-ignore state_referenced_locally
	let variableOrder = $state<string>(varProp);
	// svelte-ignore state_referenced_locally
	let valueOrder = $state<string>(valProp);
	// svelte-ignore state_referenced_locally
	let inference = $state<string>(infProp);
	// svelte-ignore state_referenced_locally
	let jumping = $state<string>(jumpProp);

	const gp = $derived(graphProblems[problem]);
	const csp = $derived(
		problem === 'australia' ? australia() : gp ? gp.make() : queens(problem === 'queens4' ? 4 : 8)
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
		problem === 'australia' || gp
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
		: gp
			? gp.summary
			: `Place ${n} queens so that none attacks another. Variable Qi is the row of the queen in column i. A cross marks a row removed from a column's domain.`}
	onkeydown={stepper.onkeydown}
>
	{#snippet visual()}
		{#if problem === 'australia'}
			<svg
				class="graph"
				viewBox="20 30 420 390"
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
		{:else if gp}
			<svg
				class="graph"
				viewBox="20 20 420 360"
				role="img"
				aria-label={`Constraint graph. ${s?.caption ?? ''}`}
			>
				{#each edges as [a, b] (a + b)}
					{@const p = gp.layout[a]}
					{@const q = gp.layout[b]}
					<line class="edge" class:arc={onArc(a, b)} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} />
				{/each}
				{#each csp.variables as v (v)}
					{@const [x, y] = gp.layout[v]}
					{@const val = s?.assignment[v]}
					{@const dom = s?.domains[v] ?? []}
					<g
						class="var"
						class:assigned={val !== undefined}
						class:current={s?.current === v}
						class:empty={dom.length === 0}
						transform={`translate(${x},${y})`}
					>
						<circle r="26" />
						<text class="vname" dy={val !== undefined ? '-0.2em' : '0.35em'} text-anchor="middle">
							{v}
						</text>
						{#if val !== undefined}<text class="vval" dy="1.1em" text-anchor="middle">
								= {val}
							</text>{/if}
						<g transform="translate(0,42)">
							{#each gp.values as c, i (c)}
								<g
									transform={`translate(${(i - (gp.values.length - 1) / 2) * 26},0)`}
									class="chip plain"
									class:gone={!dom.includes(c)}
								>
									<rect x="-12" y="-10" width="24" height="20" />
									<text dy="0.35em" text-anchor="middle">{c}</text>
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
		{#if problemOptions.length > 1}
			<Select label="Problem" bind:value={problem} options={problemOptions} />
		{/if}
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
		stroke: var(--ink-muted);
		stroke-width: 2;
	}

	.edge.arc {
		stroke: var(--second-ink);
		stroke-width: 6;
	}

	.var circle {
		fill: var(--surface);
		stroke: var(--ink-muted);
		stroke-width: 2;
	}

	.var.empty circle {
		fill: var(--incorrect-tint);
		stroke: var(--incorrect);
		stroke-width: 2;
		stroke-dasharray: 6 4;
	}

	.var.red circle,
	.chip.red rect {
		fill: var(--map-red-tint);
		stroke: var(--map-red-ink);
	}

	.var.green circle,
	.chip.green rect {
		fill: var(--map-green-tint);
		stroke: var(--map-green-ink);
	}

	.var.blue circle,
	.chip.blue rect {
		fill: var(--map-blue-tint);
		stroke: var(--map-blue-ink);
	}

	.var.current circle {
		stroke: var(--ink);
		stroke-width: 5;
	}

	.vname {
		font-weight: 600;
		font-size: 15px;
		fill: var(--ink);
	}

	.var.assigned circle {
		fill: var(--first-tint);
		stroke: var(--first-ink);
	}

	.vval {
		font-size: 12px;
		font-weight: 600;
		fill: var(--ink);
	}

	.chip.plain rect {
		fill: var(--surface-muted);
		stroke: var(--ink-muted);
	}

	.chip rect {
		stroke-width: 1.5;
	}

	.chip text {
		font-size: 11px;
		font-weight: 600;
		fill: var(--ink);
	}

	.chip.gone rect {
		fill: var(--surface);
		stroke: var(--ink-muted);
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
		overflow: hidden;
		border: var(--border-control);
		border-radius: var(--radius);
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
		background: var(--first-tint);
	}

	.sq.current {
		box-shadow: inset 0 0 0 3px var(--second-ink);
	}

	.queen {
		color: var(--ink);
	}

	.x {
		color: var(--incorrect);
		font-size: 0.7em;
	}
</style>
