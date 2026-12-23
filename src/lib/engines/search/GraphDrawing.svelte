<script lang="ts">
	/**
	 * A drawing of a graph: nodes, edges, step costs and heuristic values. The
	 * search figure colours it step by step. By itself it shows the graph that a
	 * problem gives.
	 */
	import type { GraphMap } from './problems/romania';

	interface Props {
		map: GraphMap;
		/** What the drawing shows, for screen readers. Left out, it lists the edges. */
		label?: string;
		start?: string;
		goal?: string;
		showCosts?: boolean;
		showH?: boolean;
		/** The search state of a node: current, frontier, explored, path or nothing */
		stateOf?: (node: string) => string;
		/** The nodes of the solution path, in order */
		path?: string[] | null;
	}

	let {
		map,
		label,
		start,
		goal,
		showCosts = false,
		showH = false,
		stateOf = () => '',
		path
	}: Props = $props();
	const uid = $props.id();

	const onPath = (a: string, b: string) => {
		if (!path) return false;
		const i = path.indexOf(a);
		return i >= 0 && (path[i + 1] === b || path[i - 1] === b);
	};

	const edgeList = $derived(
		map.edges.map(([a, b, cost]) => `${a} to ${b}${showCosts ? `, cost ${cost}` : ''}`).join('; ')
	);
	const hList = $derived(
		showH && map.h
			? ` Heuristic values: ${Object.keys(map.nodes)
					.filter((n) => map.h![n] !== undefined)
					.map((n) => `${n} = ${map.h![n]}`)
					.join(', ')}.`
			: ''
	);

	const xs = $derived(Object.values(map.nodes).map((p) => p[0]));
	const ys = $derived(Object.values(map.nodes).map((p) => p[1]));
	// Short names (such as 0 or S) go inside larger nodes; city names go above
	const longest = $derived(Math.max(...Object.keys(map.nodes).map((k) => k.length)));
	const inside = $derived(longest <= 3);
	const r = $derived(!inside ? 10 : longest === 3 ? 22 : 15);
	// City names need room at the sides; short names sit inside the nodes
	const padX = $derived(inside ? 34 : 76);
	const vb = $derived(
		`${Math.min(...xs) - padX} ${Math.min(...ys) - 38} ${Math.max(...xs) - Math.min(...xs) + padX * 2} ${Math.max(...ys) - Math.min(...ys) + 74}`
	);

	/** Unit directions around a node, on the screen */
	const sides = {
		above: [0, -1],
		below: [0, 1],
		left: [-1, 0],
		right: [1, 0]
	} as const;
	type Side = keyof typeof sides;

	/** The side of a node that is clear of its edges. Keeps the first side if it is clear enough. */
	function clearSide(node: string, order: Side[]): Side {
		const [x, y] = map.nodes[node];
		const near = map.edges
			.filter(([a, b]) => a === node || b === node)
			.map(([a, b]) => {
				const [ox, oy] = map.nodes[a === node ? b : a];
				return Math.atan2(oy - y, ox - x);
			});
		const clearance = (side: Side) => {
			const [dx, dy] = sides[side];
			const own = Math.atan2(dy, dx);
			return Math.min(
				Math.PI,
				...near.map((angle) => Math.abs(Math.atan2(Math.sin(angle - own), Math.cos(angle - own))))
			);
		};
		if (clearance(order[0]) > Math.PI / 4) return order[0];
		return order.reduce((best, side) => (clearance(side) > clearance(best) ? side : best));
	}

	/** Where to write a label next to a node */
	function labelAt(node: string, order: Side[]) {
		const side = clearSide(node, order);
		if (side === 'above') return { y: -r - 6, 'text-anchor': 'middle' } as const;
		if (side === 'below') return { y: r + 14, 'text-anchor': 'middle' } as const;
		return side === 'left'
			? ({ x: -r - 6, dy: '0.35em', 'text-anchor': 'end' } as const)
			: ({ x: r + 6, dy: '0.35em', 'text-anchor': 'start' } as const);
	}
</script>

<svg
	class="map"
	class:big-text={inside}
	viewBox={vb}
	role="img"
	aria-label={label ?? `Graph. ${edgeList}.${hList}`}
>
	{#if map.directed}
		<defs>
			<marker
				id={`${uid}-arrow`}
				viewBox="0 0 10 10"
				refX="10"
				refY="5"
				markerWidth="11"
				markerHeight="11"
				markerUnits="userSpaceOnUse"
				orient="auto"
			>
				<path d="M0,0 L10,5 L0,10 z" class="arrowhead" />
			</marker>
		</defs>
	{/if}
	{#each map.edges as [a, b, cost] (a + b)}
		{@const p = map.nodes[a]}
		{@const q = map.nodes[b]}
		{@const len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1}
		{@const trim = map.directed ? (r + 4) / len : 0}
		<line
			class="road"
			class:on-path={onPath(a, b)}
			x1={p[0]}
			y1={p[1]}
			x2={q[0] - (q[0] - p[0]) * trim}
			y2={q[1] - (q[1] - p[1]) * trim}
			marker-end={map.directed ? `url(#${uid}-arrow)` : undefined}
		/>
		{#if showCosts}
			<text
				class="cost halo"
				x={(p[0] + q[0]) / 2}
				y={(p[1] + q[1]) / 2}
				dy="0.32em"
				text-anchor="middle"
			>
				{cost}
			</text>
		{/if}
	{/each}
	{#each Object.entries(map.nodes) as [city, [x, y]] (city)}
		{@const st = stateOf(city)}
		<g
			class="city {st}"
			class:start={city === start}
			class:goal={city === goal}
			transform={`translate(${x},${y})`}
		>
			{#if city === goal}
				<rect x={-r} y={-r} width={r * 2} height={r * 2} />
			{:else}
				<circle {r} />
			{/if}
			{#if inside}
				{#if st === 'explored'}<path class="tick" d="M12,-20 l3,3 l6,-6" />{/if}
				<text class="name inside-label" dy="0.35em" text-anchor="middle">{city}</text>
			{:else}
				{#if st === 'explored'}<path class="tick" d="M-4,0 l3,3 l6,-6" />{/if}
				<text class="name halo" {...labelAt(city, ['above', 'below', 'right', 'left'])}>
					{city}
				</text>
			{/if}
			{#if showH && map.h && map.h[city] !== undefined}
				<text class="hval halo" {...labelAt(city, ['below', 'above', 'right', 'left'])}>
					h={map.h[city]}
				</text>
			{/if}
		</g>
	{/each}
</svg>

<style>
	.map {
		display: block;
		width: 100%;
		height: auto;
		max-height: 26rem;
		font-family: var(--font-sans);
	}

	/* Keeps the text clear of the lines under it */
	.halo {
		paint-order: stroke;
		stroke: var(--surface);
		stroke-width: 5px;
		stroke-linejoin: round;
	}

	.road {
		stroke: var(--ink-muted);
		stroke-width: 2;
	}

	.arrowhead {
		fill: var(--ink-muted);
	}

	.road.on-path {
		stroke: var(--first-ink);
		stroke-width: 6;
	}

	.cost {
		font-size: 11px;
		font-weight: 600;
	}

	.map.big-text .cost {
		font-size: 14px;
		font-weight: 600;
	}

	.city circle,
	.city rect {
		fill: var(--surface);
		stroke: var(--ink-muted);
		stroke-width: 2;
	}

	.city.start circle {
		stroke-width: 4;
	}

	.city.frontier circle,
	.city.frontier rect {
		fill: var(--second-tint);
		stroke: var(--second-ink);
		stroke-width: 2.5;
		stroke-dasharray: 5 3;
	}

	.city.current circle,
	.city.current rect {
		fill: var(--second-strong);
		stroke: var(--ink);
		stroke-width: 4;
	}

	.city.explored circle,
	.city.explored rect {
		fill: var(--first-tint);
		stroke: var(--first-ink);
		stroke-width: 2;
	}

	.city.path circle,
	.city.path rect {
		fill: var(--first-strong);
		stroke: var(--ink);
		stroke-width: 3;
	}

	.inside-label {
		font-size: 14px;
		fill: var(--ink);
	}

	.city.current .inside-label,
	.city.path .inside-label {
		fill: var(--on-strong);
	}

	.tick {
		fill: none;
		stroke: var(--first-ink);
		stroke-width: 2.5;
	}

	.name {
		font-size: 12px;
		font-weight: 600;
	}

	.hval {
		font-size: 12px;
		font-weight: 600;
		fill: var(--ink-muted);
	}
</style>
