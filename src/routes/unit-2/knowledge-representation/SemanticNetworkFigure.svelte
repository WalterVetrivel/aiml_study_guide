<script lang="ts">
	/**
	 * A small semantic network. Choose a concept to follow its "is a" links
	 * upwards and see which properties it inherits.
	 */
	import Figure from '#lib/viz/core/Figure.svelte';

	interface Concept {
		name: string;
		isA?: string;
		x: number;
		y: number;
		/** Properties stored at this concept: relation, value and position */
		props: { rel: string; value: string; x: number; y: number }[];
	}

	const concepts: Concept[] = [
		{
			name: 'Animal',
			x: 150,
			y: 40,
			props: [{ rel: 'can', value: 'Move', x: 380, y: 40 }]
		},
		{
			name: 'Mammal',
			isA: 'Animal',
			x: 150,
			y: 140,
			props: [{ rel: 'has', value: 'Hair', x: 380, y: 140 }]
		},
		{
			name: 'Cat',
			isA: 'Mammal',
			x: 150,
			y: 240,
			props: [{ rel: 'likes', value: 'Milk', x: 380, y: 240 }]
		},
		{
			name: 'Tom',
			isA: 'Cat',
			x: 150,
			y: 340,
			props: [{ rel: 'colour', value: 'Grey', x: 380, y: 340 }]
		}
	];
	const byName = new Map(concepts.map((c) => [c.name, c]));
	const RX = 62;
	const RY = 26;

	let selected = $state('Tom');

	function chainOf(name: string): Concept[] {
		const out: Concept[] = [];
		for (let c = byName.get(name); c; c = c.isA ? byName.get(c.isA) : undefined) out.push(c);
		return out;
	}
	const chain = $derived(chainOf(selected));
	const active = $derived(new Set(chain.map((c) => c.name)));
</script>

<Figure
	title="A semantic network"
	summary="Ovals are concepts and arrows are relationships. A concept inherits every property of the concepts above it."
>
	{#snippet visual()}
		<div class="picker" role="group" aria-label="Concept">
			{#each concepts.toReversed() as c (c.name)}
				<button
					type="button"
					class="choice"
					aria-pressed={selected === c.name}
					onclick={() => (selected = c.name)}
				>
					{c.name}
				</button>
			{/each}
		</div>
		<svg
			viewBox="0 0 470 380"
			role="img"
			aria-label="Semantic network: Tom is a Cat, Cat is a Mammal, Mammal is an Animal. Each concept has one property."
		>
			<defs>
				<marker
					id="sem-arrow"
					viewBox="0 0 10 10"
					refX="10"
					refY="5"
					markerWidth="14"
					markerHeight="14"
					markerUnits="userSpaceOnUse"
					orient="auto"
				>
					<path d="M0,0 L10,5 L0,10 z" class="head" />
				</marker>
			</defs>
			{#each concepts as c (c.name)}
				{@const on = active.has(c.name)}
				{#if c.isA}
					{@const up = byName.get(c.isA)!}
					<line
						class="edge"
						class:on
						x1={c.x}
						y1={c.y - RY}
						x2={up.x}
						y2={up.y + RY + 3}
						marker-end="url(#sem-arrow)"
					/>
					<text class="rel" x={c.x + 12} y={(c.y + up.y) / 2} dy="0.35em">is a</text>
				{/if}
				{#each c.props as p (p.value)}
					<line
						class="edge"
						class:on
						x1={c.x + RX}
						y1={c.y}
						x2={p.x - RX - 3}
						y2={p.y}
						marker-end="url(#sem-arrow)"
					/>
					<text class="rel" x={(c.x + p.x) / 2} y={c.y - 9} text-anchor="middle">{p.rel}</text>
					<g class="prop" class:on>
						<ellipse cx={p.x} cy={p.y} rx={RX} ry={RY} />
						<text x={p.x} y={p.y} dy="0.35em" text-anchor="middle">{p.value}</text>
					</g>
				{/each}
				<g class="concept" class:on>
					<ellipse cx={c.x} cy={c.y} rx={RX} ry={RY} />
					<text x={c.x} y={c.y} dy="0.35em" text-anchor="middle">{c.name}</text>
				</g>
			{/each}
		</svg>
	{/snippet}
	{#snippet results()}
		<div aria-live="polite">
			<p><strong>What we know about {selected}:</strong></p>
			<ul>
				{#each chain as c (c.name)}
					{#each c.props as p (p.value)}
						<li>
							{p.rel}
							{p.value.toLowerCase()}
							{c.name === selected ? '(stored here)' : `(inherited from ${c.name})`}
						</li>
					{/each}
				{/each}
			</ul>
		</div>
	{/snippet}
	{#snippet table()}
		<table>
			<thead><tr><th>Concept</th><th>Relationship</th><th>Linked to</th></tr></thead>
			<tbody>
				{#each concepts as c (c.name)}
					{#if c.isA}<tr><td>{c.name}</td><td>is a</td><td>{c.isA}</td></tr>{/if}
					{#each c.props as p (p.value)}
						<tr><td>{c.name}</td><td>{p.rel}</td><td>{p.value}</td></tr>
					{/each}
				{/each}
			</tbody>
		</table>
	{/snippet}
</Figure>

<style>
	svg {
		display: block;
		width: 100%;
		max-width: 560px;
		height: auto;
		margin: 0 auto;
		font-family: var(--font-sans);
	}

	ellipse {
		fill: var(--surface);
		stroke: var(--ink);
		stroke-width: 2.5;
	}

	.concept.on ellipse {
		fill: var(--accent);
		stroke-width: 4;
	}

	.prop.on ellipse {
		fill: var(--surface-muted);
		stroke-width: 4;
	}

	text {
		font-size: 15px;
		font-weight: 700;
		fill: var(--ink);
	}

	.concept.on text {
		fill: var(--on-block);
	}

	.rel {
		font-size: 13px;
		font-weight: 600;
	}

	.edge {
		stroke: var(--ink);
		stroke-width: 2;
	}

	.edge.on {
		stroke-width: 4;
	}

	.head {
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
		cursor: pointer;
	}

	.choice[aria-pressed='true'] {
		background: var(--accent);
		color: var(--on-block);
	}
</style>
