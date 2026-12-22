<script lang="ts">
	/** Static map of how a unit's topics build on each other. Each node links to its page. */
	import type { Topic } from '#lib/data/nav';
	import { topicPath } from '#lib/data/nav';
	import { href } from '#lib/paths';
	import { layoutConceptMap } from './conceptMap';

	let { topics, label }: { topics: Topic[]; label: string } = $props();

	const layout = $derived(layoutConceptMap(topics));
	const nodeW = 176;
	const nodeH = 76;
	const gapX = 44;
	const gapY = 24;
	const width = $derived(layout.cols * nodeW + (layout.cols - 1) * gapX + 16);
	const height = $derived(layout.rows * nodeH + (layout.rows - 1) * gapY + 16);
	const pos = $derived(
		new Map(
			layout.nodes.map((n) => [
				n.topic.id,
				{ x: 8 + n.col * (nodeW + gapX), y: 8 + n.row * (nodeH + gapY) }
			])
		)
	);
	const edges = $derived(
		topics.flatMap((t) => t.after.filter((id) => pos.has(id)).map((from) => ({ from, to: t.id })))
	);

	/** Wraps a title into at most two lines for the node */
	function lines(text: string, max = 19): string[] {
		const words = text.split(' ');
		const out: string[] = [''];
		for (const w of words) {
			const last = out[out.length - 1];
			if ((last + ' ' + w).trim().length > max && out.length < 3 && last) out.push(w);
			else out[out.length - 1] = (last + ' ' + w).trim();
		}
		return out;
	}

	/** Baseline of the first line, so the block of lines sits in the middle of the node */
	const firstLine = (y: number, count: number) => y + (nodeH - (count - 1) * 18) / 2 + 5;
</script>

<div class="map-scroll">
	<svg class="map" viewBox={`0 0 ${width} ${height}`} {width} role="group" aria-label={label}>
		<defs>
			<marker
				id="arrow"
				viewBox="0 0 10 10"
				refX="9"
				refY="5"
				markerWidth="8"
				markerHeight="8"
				orient="auto"
			>
				<path d="M0,0 L10,5 L0,10 z" class="arrowhead" />
			</marker>
		</defs>
		{#each edges as e (e.from + e.to)}
			{@const a = pos.get(e.from)!}
			{@const b = pos.get(e.to)!}
			{@const x1 = a.x + nodeW}
			{@const y1 = a.y + nodeH / 2}
			{@const x2 = b.x - 4}
			{@const y2 = b.y + nodeH / 2}
			<path
				class="edge"
				d={`M${x1},${y1} C${x1 + gapX / 2},${y1} ${x2 - gapX / 2},${y2} ${x2},${y2}`}
				marker-end="url(#arrow)"
			/>
		{/each}
		{#each layout.nodes as n (n.topic.id)}
			{@const p = pos.get(n.topic.id)!}
			{@const ready = n.topic.status === 'ready'}
			{@const ls = lines(n.topic.title)}
			{#if ready}
				<a href={href(topicPath(n.topic))} class="node ready">
					<rect x={p.x} y={p.y} width={nodeW} height={nodeH} />
					{#each ls as line, i (i)}
						<text x={p.x + 12} y={firstLine(p.y, ls.length) + i * 18}>{line}</text>
					{/each}
				</a>
			{:else}
				<g class="node planned">
					<title>{n.topic.title} (coming soon)</title>
					<rect x={p.x} y={p.y} width={nodeW} height={nodeH} />
					{#each ls as line, i (i)}
						<text x={p.x + 12} y={firstLine(p.y, ls.length) + i * 18}>{line}</text>
					{/each}
				</g>
			{/if}
		{/each}
	</svg>
</div>

<style>
	.map-scroll {
		overflow-x: auto;
		border: var(--border);
		border-radius: var(--radius);
		background: var(--surface);
		box-shadow: var(--shadow-card);
		padding: var(--space-3);
	}

	.map {
		display: block;
		/* Shrinks to fit wide screens; on phones it keeps a readable size and scrolls */
		max-width: 100%;
		min-width: 600px;
		height: auto;
		font-family: var(--font-sans);
	}

	.edge {
		fill: none;
		stroke: var(--ink-muted);
		stroke-width: 2;
	}

	.arrowhead {
		fill: var(--ink-muted);
	}

	.node rect {
		fill: var(--surface);
		stroke: var(--ink-muted);
		stroke-width: 1.5;
		rx: 4px;
	}

	.node.ready rect {
		fill: var(--accent);
		stroke: var(--accent-ink);
		stroke-width: 2;
	}

	.node.planned rect {
		stroke-dasharray: 6 4;
	}

	.node text {
		font-size: 14px;
		font-weight: 500;
		fill: var(--ink);
	}

	a.node:hover rect,
	a.node:focus-visible rect {
		stroke-width: 4;
	}
</style>
