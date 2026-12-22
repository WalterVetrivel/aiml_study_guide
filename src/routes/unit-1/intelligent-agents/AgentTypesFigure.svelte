<script lang="ts">
	/**
	 * The five agent structures from the textbook, drawn as block diagrams.
	 * Pick a type to see its parts, how information flows between them,
	 * and an example. The environment sits on the right of every diagram.
	 */
	import Figure from '#lib/viz/core/Figure.svelte';

	interface Box {
		id: string;
		label: string[];
		col: 'main' | 'side';
		row: number;
		/** Rounded boxes hold knowledge; square boxes are steps of the agent's reasoning */
		kind?: 'knowledge' | 'step' | 'io';
	}

	interface AgentType {
		id: string;
		name: string;
		boxes: Box[];
		edges: [string, string][];
		rule: string;
		uses: string;
		example: string;
		strength: string;
		limit: string;
	}

	const io = (id: 'sensors' | 'actuators', row: number): Box => ({
		id,
		label: [id === 'sensors' ? 'Sensors' : 'Actuators'],
		col: 'main',
		row,
		kind: 'io'
	});
	const model: Box[] = [
		{ id: 'state', label: ['State'], col: 'side', row: 1, kind: 'knowledge' },
		{ id: 'evolves', label: ['How the world', 'evolves'], col: 'side', row: 2, kind: 'knowledge' },
		{ id: 'effects', label: ['What my', 'actions do'], col: 'side', row: 3, kind: 'knowledge' }
	];

	const types: AgentType[] = [
		{
			id: 'simple',
			name: 'Simple reflex agent',
			boxes: [
				io('sensors', 0),
				{ id: 'now', label: ['What the world', 'is like now'], col: 'main', row: 1, kind: 'step' },
				{
					id: 'rules',
					label: ['Condition-action', 'rules'],
					col: 'side',
					row: 2,
					kind: 'knowledge'
				},
				{ id: 'act', label: ['What action I', 'should do now'], col: 'main', row: 2, kind: 'step' },
				io('actuators', 3)
			],
			edges: [
				['sensors', 'now'],
				['now', 'act'],
				['rules', 'act'],
				['act', 'actuators']
			],
			rule: 'Uses only the current percept and if-then rules.',
			uses: 'The current percept and condition-action rules. It has no memory.',
			example: 'The vacuum agent: if the square is dirty, then suck.',
			strength: 'Very simple and fast.',
			limit: 'Works well only if the environment is fully observable.'
		},
		{
			id: 'model',
			name: 'Model-based reflex agent',
			boxes: [
				io('sensors', 0),
				...model,
				{ id: 'now', label: ['What the world', 'is like now'], col: 'main', row: 1, kind: 'step' },
				{
					id: 'rules',
					label: ['Condition-action', 'rules'],
					col: 'side',
					row: 4,
					kind: 'knowledge'
				},
				{ id: 'act', label: ['What action I', 'should do now'], col: 'main', row: 4, kind: 'step' },
				io('actuators', 5)
			],
			edges: [
				['sensors', 'now'],
				['state', 'now'],
				['evolves', 'now'],
				['effects', 'now'],
				['now', 'act'],
				['rules', 'act'],
				['act', 'actuators']
			],
			rule: 'Remembers the parts of the world it cannot see now. Then it uses if-then rules.',
			uses: 'An internal state (memory), a model of how the world works, and condition-action rules.',
			example: 'A self-driving car that remembers a car in its blind spot.',
			strength: 'Works in partially observable environments.',
			limit: 'It still follows fixed rules, so it cannot plan for a goal.'
		},
		{
			id: 'goal',
			name: 'Goal-based agent',
			boxes: [
				io('sensors', 0),
				...model,
				{ id: 'now', label: ['What the world', 'is like now'], col: 'main', row: 1, kind: 'step' },
				{
					id: 'future',
					label: ['What it will be like', 'if I do action A'],
					col: 'main',
					row: 2,
					kind: 'step'
				},
				{ id: 'goals', label: ['Goals'], col: 'side', row: 4, kind: 'knowledge' },
				{ id: 'act', label: ['What action I', 'should do now'], col: 'main', row: 4, kind: 'step' },
				io('actuators', 5)
			],
			edges: [
				['sensors', 'now'],
				['state', 'now'],
				['evolves', 'now'],
				['effects', 'future'],
				['now', 'future'],
				['future', 'act'],
				['goals', 'act'],
				['act', 'actuators']
			],
			rule: 'Thinks about the future: “If I do this, will I reach my goal?” It uses search and planning.',
			uses: 'A model of the world and a goal.',
			example: 'A taxi that chooses its turns based on the destination.',
			strength: 'Flexible. To change its behaviour, change the goal.',
			limit: 'It cannot tell a good route from a bad route if both reach the goal.'
		},
		{
			id: 'utility',
			name: 'Utility-based agent',
			boxes: [
				io('sensors', 0),
				...model,
				{ id: 'now', label: ['What the world', 'is like now'], col: 'main', row: 1, kind: 'step' },
				{
					id: 'future',
					label: ['What it will be like', 'if I do action A'],
					col: 'main',
					row: 2,
					kind: 'step'
				},
				{ id: 'utility', label: ['Utility'], col: 'side', row: 4, kind: 'knowledge' },
				{
					id: 'happy',
					label: ['How happy I will be', 'in such a state'],
					col: 'main',
					row: 3,
					kind: 'step'
				},
				{ id: 'act', label: ['What action I', 'should do now'], col: 'main', row: 4, kind: 'step' },
				io('actuators', 5)
			],
			edges: [
				['sensors', 'now'],
				['state', 'now'],
				['evolves', 'now'],
				['effects', 'future'],
				['now', 'future'],
				['future', 'happy'],
				['utility', 'happy'],
				['happy', 'act'],
				['act', 'actuators']
			],
			rule: 'A utility function gives each state a number that shows how good it is. The agent chooses the action with the highest expected utility.',
			uses: 'A model of the world and a utility function.',
			example: 'A taxi that balances speed, safety and cost.',
			strength: 'Can choose well when goals conflict, such as speed and safety.',
			limit: 'Calculating the utility of every choice can take a lot of time.'
		},
		{
			id: 'learning',
			name: 'Learning agent',
			boxes: [
				io('sensors', 0),
				{
					id: 'standard',
					label: ['Performance', 'standard'],
					col: 'side',
					row: 0,
					kind: 'knowledge'
				},
				{ id: 'critic', label: ['Critic'], col: 'main', row: 1, kind: 'step' },
				{ id: 'learn', label: ['Learning', 'element'], col: 'main', row: 2, kind: 'step' },
				{ id: 'problem', label: ['Problem', 'generator'], col: 'side', row: 3, kind: 'step' },
				{ id: 'perf', label: ['Performance', 'element'], col: 'main', row: 3, kind: 'step' },
				io('actuators', 4)
			],
			edges: [
				['sensors', 'critic'],
				['standard', 'critic'],
				['critic', 'learn'],
				['learn', 'perf'],
				['learn', 'problem'],
				['problem', 'perf'],
				['perf', 'actuators']
			],
			rule: 'The performance element chooses actions. The critic gives feedback. The learning element uses the feedback to improve. The problem generator suggests new actions to try.',
			uses: 'Feedback from the critic.',
			example:
				'A taxi makes a sharp turn and other drivers shout. It learns that this was a bad action.',
			strength: 'Improves with experience and can work in unknown environments.',
			limit: 'Needs time and feedback to learn.'
		}
	];

	let selected = $state('model');
	const t = $derived(types.find((x) => x.id === selected)!);

	const W = 150;
	const H = 44;
	const colX = { side: 30, main: 230 } as const;
	const rowY = (r: number) => 34 + r * 66;
	const rows = $derived(Math.max(...t.boxes.map((b) => b.row)) + 1);
	const height = $derived(rowY(rows) + 10);
	const byId = $derived(new Map(t.boxes.map((b) => [b.id, b])));

	function edgePath(fromId: string, toId: string): string {
		const a = byId.get(fromId)!;
		const b = byId.get(toId)!;
		const ax = colX[a.col];
		const bx = colX[b.col];
		const ay = rowY(a.row);
		const by = rowY(b.row);
		if (a.col === b.col) {
			// Straight down the same column
			const x = ax + W / 2;
			return `M${x},${ay + H} L${x},${by - 2}`;
		}
		if (a.col === 'side') {
			// From the side box's right edge into the main box's left edge
			const y1 = ay + H / 2;
			const y2 = by + H / 2 + (a.row - b.row) * 4;
			const mid = ax + W + 10 + b.row * 7;
			return `M${ax + W},${y1} L${mid},${y1} L${mid},${y2} L${bx - 2},${y2}`;
		}
		// Main to side (learning element to problem generator)
		const y1 = ay + H / 2 + 8;
		const y2 = by + H / 2;
		return `M${ax},${y1} L${bx + W + 12},${y1} L${bx + W + 12},${y2 - 12} L${bx + W + 2},${y2 - 12}`;
	}
</script>

<Figure
	title="Agent structures"
	summary="Rounded boxes show what the agent knows. Square boxes show the steps it follows. Choose an agent type to compare."
>
	{#snippet visual()}
		<div class="picker" role="group" aria-label="Agent type">
			{#each types as x (x.id)}
				<button
					type="button"
					class="choice"
					aria-pressed={selected === x.id}
					onclick={() => (selected = x.id)}
				>
					{x.name}
				</button>
			{/each}
		</div>
		<svg
			viewBox={`0 0 600 ${height}`}
			role="img"
			aria-label={`${t.name}: ${t.edges.map(([a, b]) => `${byId.get(a)?.label.join(' ')} to ${byId.get(b)?.label.join(' ')}`).join('; ')}.`}
		>
			<defs>
				<marker
					id="agent-arrow"
					viewBox="0 0 10 10"
					refX="9"
					refY="5"
					markerWidth="7"
					markerHeight="7"
					orient="auto-start-reverse"
				>
					<path d="M0,0 L10,5 L0,10 z" class="head" />
				</marker>
			</defs>
			<rect class="agent" x="8" y="8" width="400" height={height - 16} />
			<text class="region" x="20" y={height - 18}>Agent</text>
			<rect class="env" x="470" y="8" width="122" height={height - 16} />
			<text class="region" x="531" y={height / 2} text-anchor="middle">Environment</text>

			<path
				class="edge"
				d={`M470,${rowY(0) + H / 2} L${colX.main + W + 2},${rowY(0) + H / 2}`}
				marker-end="url(#agent-arrow)"
			/>
			<text class="edge-label" x="439" y={rowY(0) + H / 2 - 8} text-anchor="middle">percepts</text>
			{#if byId.get('actuators')}
				{@const ay = rowY(byId.get('actuators')!.row) + H / 2}
				<path
					class="edge"
					d={`M${colX.main + W},${ay} L468,${ay}`}
					marker-end="url(#agent-arrow)"
				/>
				<text class="edge-label" x="439" y={ay - 8} text-anchor="middle">actions</text>
			{/if}

			{#each t.edges as [a, b] (a + b)}
				<path class="edge" d={edgePath(a, b)} marker-end="url(#agent-arrow)" />
			{/each}

			{#each t.boxes as box (box.id)}
				{@const x = colX[box.col]}
				{@const y = rowY(box.row)}
				<g class="box {box.kind}">
					<rect {x} {y} width={W} height={H} rx={box.kind === 'knowledge' ? 14 : 0} />
					{#each box.label as line, i (i)}
						<text
							x={x + W / 2}
							y={y + H / 2 + (i - (box.label.length - 1) / 2) * 15}
							dy="0.35em"
							text-anchor="middle"
						>
							{line}
						</text>
					{/each}
				</g>
			{/each}
		</svg>
	{/snippet}

	{#snippet results()}
		<div class="detail" aria-live="polite">
			<p class="name">{t.name}</p>
			<dl>
				<dt>How it chooses</dt>
				<dd>{t.rule}</dd>
				<dt>What it uses</dt>
				<dd>{t.uses}</dd>
				<dt>Example</dt>
				<dd>{t.example}</dd>
				<dt>Strength</dt>
				<dd>{t.strength}</dd>
				<dt>Limitation</dt>
				<dd>{t.limit}</dd>
			</dl>
		</div>
	{/snippet}

	{#snippet table()}
		<table>
			<thead>
				<tr><th>Agent type</th><th>How it chooses</th><th>Example</th><th>Limitation</th></tr>
			</thead>
			<tbody>
				{#each types as x (x.id)}
					<tr><td>{x.name}</td><td>{x.rule}</td><td>{x.example}</td><td>{x.limit}</td></tr>
				{/each}
			</tbody>
		</table>
	{/snippet}
</Figure>

<style>
	svg {
		display: block;
		width: 100%;
		max-width: 760px;
		height: auto;
		margin: 0 auto;
		font-family: var(--font-sans);
	}

	.agent {
		fill: none;
		stroke: var(--ink);
		stroke-width: 3;
	}

	.env {
		fill: var(--accent);
		stroke: var(--ink);
		stroke-width: 3;
	}

	.region {
		font-weight: 900;
		font-size: 14px;
		fill: var(--ink);
		text-transform: uppercase;
	}

	.env + .region {
		fill: var(--on-block);
	}

	.box rect {
		fill: var(--surface);
		stroke: var(--ink);
		stroke-width: 2.5;
	}

	.box.knowledge rect {
		fill: var(--surface-muted);
	}

	.box.io rect {
		fill: var(--ink);
	}

	.box text {
		font-size: 12px;
		font-weight: 700;
		fill: var(--ink);
	}

	.box.io text {
		fill: var(--paper);
	}

	.edge {
		fill: none;
		stroke: var(--ink);
		stroke-width: 2;
	}

	.head {
		fill: var(--ink);
	}

	.edge-label {
		font-size: 11px;
		font-weight: 600;
		fill: var(--ink);
	}

	.picker {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
		margin-bottom: var(--space-4);
	}

	.choice {
		padding: var(--space-2) var(--space-3);
		border: var(--border);
		background: var(--surface);
		color: var(--ink);
		font: inherit;
		font-weight: 700;
		text-align: left;
		cursor: pointer;
		transition: transform var(--dur-press) var(--ease);
	}

	.choice:hover {
		transform: translate(-1px, -1px);
		box-shadow: var(--shadow-button);
	}

	.choice[aria-pressed='true'] {
		background: var(--accent);
		color: var(--on-block);
	}

	.detail .name {
		font-weight: 900;
		font-size: var(--text-sub);
		margin-bottom: var(--space-2);
	}

	dl {
		display: grid;
		grid-template-columns: minmax(8rem, auto) minmax(0, 1fr);
		gap: var(--space-2) var(--space-4);
		margin: 0;
	}

	dt {
		font-weight: 800;
	}

	dd {
		margin: 0;
	}

	@media (max-width: 560px) {
		dl {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
