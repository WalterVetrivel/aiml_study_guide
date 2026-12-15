<script lang="ts">
	/**
	 * The state space of the two-square vacuum world: 8 states joined by the
	 * actions L (Left), R (Right) and S (Suck). Select a state to see where
	 * each action leads.
	 */
	import Figure from '#lib/viz/core/Figure.svelte';

	interface VState {
		id: number;
		at: 'A' | 'B';
		dirtA: boolean;
		dirtB: boolean;
	}

	// Numbered as in the textbook's figure: odd numbers have the agent in A
	const states: VState[] = [
		{ id: 1, at: 'A', dirtA: true, dirtB: true },
		{ id: 2, at: 'B', dirtA: true, dirtB: true },
		{ id: 3, at: 'A', dirtA: true, dirtB: false },
		{ id: 4, at: 'B', dirtA: true, dirtB: false },
		{ id: 5, at: 'A', dirtA: false, dirtB: true },
		{ id: 6, at: 'B', dirtA: false, dirtB: true },
		{ id: 7, at: 'A', dirtA: false, dirtB: false },
		{ id: 8, at: 'B', dirtA: false, dirtB: false }
	];

	const find = (at: 'A' | 'B', dirtA: boolean, dirtB: boolean) =>
		states.find((s) => s.at === at && s.dirtA === dirtA && s.dirtB === dirtB)!;

	function result(s: VState, action: 'L' | 'R' | 'S'): VState {
		if (action === 'L') return find('A', s.dirtA, s.dirtB);
		if (action === 'R') return find('B', s.dirtA, s.dirtB);
		return s.at === 'A' ? find('A', false, s.dirtB) : find('B', s.dirtA, false);
	}

	// Layout: columns by dirt, rows by agent position
	const col = (s: VState) => (s.dirtA && s.dirtB ? 0 : s.dirtA ? 1 : s.dirtB ? 2 : 3);
	const pos = (s: VState): [number, number] => [20 + col(s) * 150, s.at === 'A' ? 70 : 210];
	const W = 100;
	const H = 50;

	let selected = $state(1);
	const sel = $derived(states.find((s) => s.id === selected)!);
	const outs = $derived((['L', 'R', 'S'] as const).map((a) => ({ action: a, to: result(sel, a) })));
	const isGoal = (s: VState) => !s.dirtA && !s.dirtB;
	const name = { L: 'Left', R: 'Right', S: 'Suck' };
	const describe = (s: VState) =>
		`State ${s.id}: agent in ${s.at}, A ${s.dirtA ? 'dirty' : 'clean'}, B ${s.dirtB ? 'dirty' : 'clean'}`;

	// Edges without self-loops
	const edges = states.flatMap((s) =>
		(['L', 'R', 'S'] as const)
			.map((a) => ({ from: s, to: result(s, a), a }))
			.filter((e) => e.to.id !== e.from.id)
	);

	function edgePath(e: { from: VState; to: VState; a: string }): string {
		const [x1, y1] = pos(e.from);
		const [x2, y2] = pos(e.to);
		if (e.a === 'S') {
			// Suck moves right along a row; arrows that skip a column bend above the row
			if (col(e.to) - col(e.from) === 2) {
				return `M${x1 + W / 2},${y1} C${x1 + W / 2},${y1 - 55} ${x2 + W / 2},${y2 - 55} ${x2 + W / 2},${y2 - 3}`;
			}
			return `M${x1 + W},${y1 + H / 2} L${x2 - 3},${y2 + H / 2}`;
		}
		// L and R go up and down within a column, side by side
		const dx = e.a === 'R' ? W / 2 - 14 : W / 2 + 14;
		return e.a === 'R'
			? `M${x1 + dx},${y1 + H} L${x2 + dx},${y2 - 3}`
			: `M${x1 + dx},${y1} L${x2 + dx},${y2 + H + 3}`;
	}
</script>

<Figure
	title="State space of the vacuum world"
	summary="Eight states: the agent (large dot) is in A or B, and each square is dirty (small dot) or clean. Arrows show Left (L), Right (R) and Suck (S). Actions that change nothing, such as Left in square A, are left out. States 7 and 8 are goals. Select a state to see its successors."
>
	{#snippet visual()}
		<svg viewBox="0 0 600 290" role="img" aria-label={`${describe(sel)}.`}>
			<defs>
				<marker
					id="vs-arrow"
					viewBox="0 0 10 10"
					refX="9"
					refY="5"
					markerWidth="10"
					markerHeight="10"
					markerUnits="userSpaceOnUse"
					orient="auto"
				>
					<path d="M0,0 L10,5 L0,10 z" class="head" />
				</marker>
			</defs>
			{#each edges as e (e.from.id + e.a)}
				{@const active = e.from.id === selected}
				<path class="edge" class:active d={edgePath(e)} marker-end="url(#vs-arrow)" />
			{/each}
			{#each edges as e (e.from.id + e.a + 'l')}
				{@const [x1, y1] = pos(e.from)}
				{@const [x2, y2] = pos(e.to)}
				{@const lx =
					e.a === 'S'
						? col(e.to) - col(e.from) === 2
							? (x1 + x2) / 2 + W / 2
							: (x1 + W + x2) / 2
						: x1 + (e.a === 'R' ? W / 2 - 24 : W / 2 + 24)}
				{@const ly =
					e.a === 'S'
						? col(e.to) - col(e.from) === 2
							? y1 - 40
							: y1 + H / 2 - 6
						: (y1 + y2 + H) / 2}
				<text class="elabel halo" x={lx} y={ly} text-anchor="middle">{e.a}</text>
			{/each}
			{#each states as s (s.id)}
				{@const [x, y] = pos(s)}
				<g
					class="state"
					class:selected={s.id === selected}
					class:goal={isGoal(s)}
					class:succ={outs.some((o) => o.to.id === s.id) && s.id !== selected}
				>
					<rect class="frame" {x} {y} width={W} height={H} />
					<line x1={x + W / 2} y1={y} x2={x + W / 2} y2={y + H} class="mid" />
					{#if s.dirtA}<circle class="dirt" cx={x + 32} cy={y + 36} r="5" />{/if}
					{#if s.dirtB}<circle class="dirt" cx={x + W - 18} cy={y + 36} r="5" />{/if}
					<circle class="bot" cx={s.at === 'A' ? x + 18 : x + W / 2 + 18} cy={y + 18} r="9" />
					<text class="num" x={x + 2} y={y + H + 14}>{s.id}</text>
				</g>
			{/each}
		</svg>
		<div class="picker" role="group" aria-label="Select a state">
			{#each states as s (s.id)}
				<button
					type="button"
					class="choice"
					aria-pressed={selected === s.id}
					aria-label={describe(s)}
					onclick={() => (selected = s.id)}
				>
					{s.id}
				</button>
			{/each}
		</div>
	{/snippet}

	{#snippet results()}
		<p><strong>{describe(sel)}.</strong>{isGoal(sel) ? ' This is a goal state.' : ''}</p>
		<ul>
			{#each outs as o (o.action)}
				<li>
					{name[o.action]} → state {o.to.id}{o.to.id === sel.id ? ' (no change)' : ''}
				</li>
			{/each}
		</ul>
	{/snippet}

	{#snippet table()}
		<table>
			<thead>
				<tr><th>State</th><th>Agent</th><th>A</th><th>B</th><th>L</th><th>R</th><th>S</th></tr>
			</thead>
			<tbody>
				{#each states as s (s.id)}
					<tr>
						<td>{s.id}{isGoal(s) ? ' (goal)' : ''}</td><td>{s.at}</td><td>
							{s.dirtA ? 'Dirty' : 'Clean'}
						</td><td>{s.dirtB ? 'Dirty' : 'Clean'}</td><td>{result(s, 'L').id}</td><td>
							{result(s, 'R').id}
						</td><td>{result(s, 'S').id}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	{/snippet}
</Figure>

<style>
	svg {
		display: block;
		width: 100%;
		max-width: 720px;
		height: auto;
		margin: 0 auto;
		font-family: var(--font-sans);
	}

	.halo {
		paint-order: stroke;
		stroke: var(--surface);
		stroke-width: 4px;
	}

	.edge {
		fill: none;
		stroke: var(--ink-muted);
		stroke-width: 1.5;
	}

	.edge.active {
		stroke: var(--ink);
		stroke-width: 4;
	}

	.head {
		fill: var(--ink);
	}

	.elabel {
		font-size: 12px;
		font-weight: 800;
		fill: var(--ink);
	}

	.frame {
		fill: var(--surface);
		stroke: var(--ink);
		stroke-width: 2.5;
	}

	.goal .frame {
		stroke-width: 5;
	}

	.succ .frame {
		fill: var(--surface-muted);
		stroke-dasharray: 6 3;
	}

	.selected .frame {
		fill: var(--accent);
	}

	.mid {
		stroke: var(--ink);
		stroke-width: 1.5;
	}

	.dirt {
		fill: var(--ink-muted);
	}

	.bot {
		fill: var(--ink);
	}

	.selected .dirt,
	.selected .bot {
		fill: var(--on-block);
	}

	.num {
		font-size: 12px;
		font-weight: 800;
		fill: var(--ink);
	}

	.picker {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: var(--space-2);
		margin-top: var(--space-3);
	}

	.choice {
		min-width: 44px;
		min-height: 44px;
		border: var(--border);
		background: var(--surface);
		color: var(--ink);
		font: inherit;
		font-weight: 800;
		cursor: pointer;
	}

	.choice[aria-pressed='true'] {
		background: var(--accent);
		color: var(--on-block);
	}

	ul {
		margin: 0;
	}
</style>
