<script lang="ts">
	/** The burglary network turned into a junction tree, with the two phases of message passing. */
	import Figure from '#lib/viz/core/Figure.svelte';
	import StepControls from '#lib/viz/core/StepControls.svelte';
	import { Stepper, type Step } from '#lib/viz/core/stepper.svelte';
	import { burglary } from '#lib/engines/bayes/network';

	interface JtStep extends Step {
		view: 'graph' | 'tree';
		/** Arrows on the original edges, and the added edge between the parents */
		directed?: boolean;
		joined?: boolean;
		messages?: 'collect' | 'distribute';
	}

	const steps: JtStep[] = [
		{ caption: 'Start with the burglary network.', view: 'graph', directed: true },
		{
			caption: 'Alarm has two parents, B and E. Connect them, and remove the arrow directions.',
			view: 'graph',
			joined: true
		},
		{
			caption:
				'Triangulation: look for cycles of four or more nodes without a chord. There are none, so nothing is added.',
			view: 'graph',
			joined: true
		},
		{
			caption:
				'Build the junction tree. The cliques are {A, B, E}, {A, J} and {A, M}. The separator between them is A.',
			view: 'tree'
		},
		{
			caption: 'Message passing, phase 1 (collect): the outer cliques send messages to the root.',
			view: 'tree',
			messages: 'collect'
		},
		{
			caption: 'Message passing, phase 2 (distribute): the root sends messages back.',
			view: 'tree',
			messages: 'distribute'
		}
	];
	const stepper = new Stepper<JtStep>(steps);
	const s = $derived(stepper.current);

	const R = 26;
	const at = (name: string) => burglary.nodes.find((n) => n.name === name)!;
	const edges = burglary.nodes.flatMap((n) => n.parents.map((p) => [p, n.name] as const));
	/** An edge cut short so it ends at the edge of each circle */
	function line(a: string, b: string) {
		const p = at(a);
		const q = at(b);
		const len = Math.hypot(q.x! - p.x!, q.y! - p.y!);
		const ux = (q.x! - p.x!) / len;
		const uy = (q.y! - p.y!) / len;
		return {
			x1: p.x! + ux * R,
			y1: p.y! + uy * R,
			x2: q.x! - ux * (R + 3),
			y2: q.y! - uy * (R + 3)
		};
	}

	const cliques = [
		{ id: 'A, B, E', x: 210, y: 50 },
		{ id: 'A, J', x: 90, y: 240 },
		{ id: 'A, M', x: 330, y: 240 }
	];
</script>

<Figure
	title="Building a junction tree"
	summary="The burglary network becomes a tree with three cliques. The small squares are separators: the variables that two cliques share."
	onkeydown={stepper.onkeydown}
>
	{#snippet visual()}
		<svg viewBox="0 0 420 300" role="img" aria-label={s.caption}>
			<defs>
				<marker
					id="jt-arrow"
					viewBox="0 0 10 10"
					refX="10"
					refY="5"
					markerWidth="15"
					markerHeight="15"
					markerUnits="userSpaceOnUse"
					orient="auto"
				>
					<path d="M0,0 L10,5 L0,10 z" class="head" />
				</marker>
			</defs>
			{#if s.view === 'graph'}
				{#each edges as [a, b] (a + b)}
					<line
						class="edge"
						{...line(a, b)}
						marker-end={s.directed ? 'url(#jt-arrow)' : undefined}
					/>
				{/each}
				{#if s.joined}
					<line class="edge added" {...line('B', 'E')} />
					<text x="210" y="38" text-anchor="middle">added edge</text>
				{/if}
				{#each burglary.nodes as n (n.name)}
					<circle cx={n.x} cy={n.y} r={R} />
					<text x={n.x} y={n.y} dy="0.35em" text-anchor="middle">{n.name}</text>
				{/each}
			{:else}
				{#each cliques.slice(1) as c (c.id)}
					{@const mx = (c.x + 210) / 2}
					<line class="edge" x1="210" y1="74" x2={c.x} y2={c.y - 24} />
					{#if s.messages}
						{@const side = c.x < 210 ? -26 : 26}
						{@const top = { x: 210 + (c.x - 210) * 0.15 + side, y: 84 }}
						{@const low = { x: 210 + (c.x - 210) * 0.85 + side, y: 206 }}
						{@const from = s.messages === 'collect' ? low : top}
						{@const to = s.messages === 'collect' ? top : low}
						<line
							class="message"
							x1={from.x}
							y1={from.y}
							x2={to.x}
							y2={to.y}
							marker-end="url(#jt-arrow)"
						/>
					{/if}
					<rect class="sep" x={mx - 15} y="130" width="30" height="30" />
					<text x={mx} y="145" dy="0.35em" text-anchor="middle">A</text>
				{/each}
				{#each cliques as c, i (c.id)}
					<rect
						class="clique"
						class:root={i === 0}
						x={c.x - 58}
						y={c.y - 24}
						width="116"
						height="48"
						rx="24"
					/>
					<text class:on={i === 0} x={c.x} y={c.y} dy="0.35em" text-anchor="middle">{c.id}</text>
				{/each}
				<text x="284" y="50" dy="0.35em">root</text>
			{/if}
		</svg>
	{/snippet}
	{#snippet controls()}
		<StepControls {stepper} />
	{/snippet}
	{#snippet table()}
		<ol>
			{#each steps as row, i (i)}<li>{row.caption}</li>{/each}
		</ol>
	{/snippet}
</Figure>

<style>
	svg {
		display: block;
		width: 100%;
		max-width: 520px;
		height: auto;
		margin: 0 auto;
		font-family: var(--font-sans);
	}

	circle,
	.clique,
	.sep {
		fill: var(--surface);
		stroke: var(--ink-muted);
		stroke-width: 2;
	}

	.clique.root {
		fill: var(--second-strong);
		stroke: var(--ink);
		stroke-width: 4;
	}

	.sep {
		fill: var(--surface-muted);
	}

	text {
		font-size: 15px;
		font-weight: 600;
		fill: var(--ink);
	}

	text.on {
		fill: var(--on-strong);
	}

	.edge,
	.message {
		stroke: var(--ink-muted);
		stroke-width: 2;
	}

	.edge.added {
		stroke: var(--second-ink);
		stroke-width: 4;
		stroke-dasharray: 9 6;
	}

	.message {
		stroke: var(--second-ink);
		stroke-width: 4;
	}

	.head {
		fill: var(--second-ink);
	}
</style>
