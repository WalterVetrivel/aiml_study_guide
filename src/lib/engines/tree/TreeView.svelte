<script lang="ts" module>
	export interface TreeViewNode {
		id: string;
		parent: string | null;
		/** Text inside the node */
		label: string;
		/** Small text under the node, such as f = 393 */
		note?: string;
		/** Text on the edge from the parent, such as an action or a branch value */
		edgeLabel?: string;
		/** Visual state: current, frontier, explored, path, pruned, max, min, chance, leaf */
		state?: string;
		/** Draw as a square (for example MIN nodes or leaves) instead of a circle */
		shape?: 'circle' | 'square' | 'triangle-up' | 'triangle-down' | 'box';
	}
</script>

<script lang="ts">
	/**
	 * Draws any rooted tree with the tidy layout. Used for search trees, game
	 * trees and decision trees. Node states are shown with fill and outline,
	 * never colour alone.
	 */
	import { layoutTree } from './layout';

	interface Props {
		nodes: TreeViewNode[];
		label: string;
		/** Horizontal space per leaf slot and per level, in SVG units */
		spacing?: number;
		level?: number;
		nodeSize?: number;
		/** Box width for shape 'box' */
		boxWidth?: number;
		/** Largest on-screen size relative to SVG units; smaller screens scale it down */
		maxScale?: number;
	}

	let {
		nodes,
		label,
		spacing = 64,
		level = 84,
		nodeSize = 22,
		boxWidth = 120,
		maxScale = 1.4
	}: Props = $props();

	const layout = $derived(layoutTree(nodes));
	const pad = $derived(Math.max(nodeSize, boxWidth / 2) + 8);
	const width = $derived(Math.max(layout.width - 1, 0) * spacing + pad * 2);
	const height = $derived((layout.depth - 1) * level + nodeSize * 2 + 40);
	const pos = $derived(
		new Map(
			layout.nodes.map((n) => [n.id, { x: pad + n.x * spacing, y: nodeSize + 8 + n.depth * level }])
		)
	);
	const byId = $derived(new Map(nodes.map((n) => [n.id, n])));

	function trianglePath(up: boolean, r: number) {
		return up
			? `M0,${-r} L${r},${r * 0.8} L${-r},${r * 0.8} Z`
			: `M0,${r} L${r},${-r * 0.8} L${-r},${-r * 0.8} Z`;
	}
</script>

<svg
	class="tree"
	width={width * maxScale}
	height={height * maxScale}
	viewBox={`0 0 ${width} ${height}`}
	role="img"
	aria-label={label}
>
	{#each layout.nodes as n (n.id)}
		{#if n.parent}
			{@const a = pos.get(n.parent)!}
			{@const b = pos.get(n.id)!}
			<line class="edge {byId.get(n.id)?.state ?? ''}" x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
		{/if}
	{/each}
	{#each layout.nodes as n (n.id)}
		{@const info = byId.get(n.id)!}
		{#if n.parent && info.edgeLabel}
			{@const a = pos.get(n.parent)!}
			{@const b = pos.get(n.id)!}
			<text
				class="edge-label halo"
				x={a.x + (b.x - a.x) * 0.6}
				y={a.y + (b.y - a.y) * 0.6}
				dy="0.32em"
				text-anchor="middle"
			>
				{info.edgeLabel}
			</text>
		{/if}
	{/each}
	{#each layout.nodes as n (n.id)}
		{@const p = pos.get(n.id)!}
		{@const info = byId.get(n.id)!}
		{@const shape = info.shape ?? 'circle'}
		<g class="node {info.state ?? ''}" transform={`translate(${p.x},${p.y})`}>
			{#if shape === 'circle'}
				<circle r={nodeSize} />
			{:else if shape === 'square'}
				<rect x={-nodeSize} y={-nodeSize} width={nodeSize * 2} height={nodeSize * 2} />
			{:else if shape === 'box'}
				<rect x={-boxWidth / 2} y={-nodeSize} width={boxWidth} height={nodeSize * 2} />
			{:else}
				<path d={trianglePath(shape === 'triangle-up', nodeSize * 1.15)} />
			{/if}
			{#if shape === 'box' && info.note}
				<text class="node-label" dy="-0.15em" text-anchor="middle">{info.label}</text>
				<text class="note inside" dy="1.05em" text-anchor="middle">{info.note}</text>
			{:else}
				<text class="node-label" dy="0.35em" text-anchor="middle">{info.label}</text>
			{/if}
			{#if info.note && shape !== 'box'}
				<text class="note halo" y={nodeSize + 15} text-anchor="middle">{info.note}</text>
			{/if}
		</g>
	{/each}
</svg>

<style>
	.halo {
		paint-order: stroke;
		stroke: var(--surface);
		stroke-width: 4px;
		stroke-linejoin: round;
	}

	.tree {
		display: block;
		max-width: 100%;
		height: auto;
		margin: 0 auto;
		max-height: 70vh;
		font-family: var(--font-sans);
	}

	.edge {
		stroke: var(--ink);
		stroke-width: 2;
	}

	.edge.path {
		stroke-width: 6;
	}

	.edge.pruned {
		stroke-dasharray: 5 5;
		opacity: 0.6;
	}

	.edge-label {
		font-size: 12px;
		font-weight: 700;
		fill: var(--ink);
	}

	.node :global(circle),
	.node :global(rect),
	.node :global(path) {
		fill: var(--surface);
		stroke: var(--ink);
		stroke-width: 3;
	}

	.node-label {
		font-size: 13px;
		font-weight: 800;
		fill: var(--ink);
	}

	.note {
		font-size: 12px;
		font-weight: 600;
		fill: var(--ink);
	}

	.node.frontier :global(circle),
	.node.frontier :global(rect),
	.node.frontier :global(path) {
		fill: var(--accent);
		stroke-width: 5;
	}

	.node.frontier .node-label {
		fill: var(--on-block);
	}

	.node.current :global(circle),
	.node.current :global(rect),
	.node.current :global(path) {
		fill: var(--ink);
	}

	.node.current .node-label,
	.node.current .note.inside {
		fill: var(--paper);
	}

	.node.explored :global(circle),
	.node.explored :global(rect),
	.node.explored :global(path) {
		fill: var(--surface-muted);
	}

	.node.path :global(circle),
	.node.path :global(rect),
	.node.path :global(path) {
		fill: var(--unit-4);
		stroke-width: 5;
	}

	.node.path .node-label,
	.node.path .note.inside,
	.node.frontier .note.inside {
		fill: var(--on-block);
	}

	/* Muted, but still opaque, so edges do not show through the node */
	.node.pruned :global(circle),
	.node.pruned :global(rect),
	.node.pruned :global(path) {
		fill: var(--surface);
		stroke: var(--ink-muted);
		stroke-dasharray: 4 3;
	}

	.node.pruned :global(text) {
		fill: var(--ink-muted);
	}
</style>
