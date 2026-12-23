<script lang="ts">
	/**
	 * Interactive graph search on a road map. Pick an algorithm and a start city,
	 * then step through: the map shows the node being expanded, the frontier and
	 * the explored set, and the panel lists g, h and f for every frontier node.
	 */
	import Figure from '#lib/viz/core/Figure.svelte';
	import StepControls from '#lib/viz/core/StepControls.svelte';
	import Select from '#lib/viz/core/Select.svelte';
	import Slider from '#lib/viz/core/Slider.svelte';
	import { Stepper } from '#lib/viz/core/stepper.svelte';
	import TreeView, { type TreeViewNode } from '#lib/engines/tree/TreeView.svelte';
	import { algorithms, algorithmById, type AlgorithmId } from './algorithms';
	import { graphProblem, romania, type GraphMap } from './problems/romania';
	import type { SearchStep } from './types';

	interface Props {
		title?: string;
		map?: GraphMap;
		start?: string;
		goal?: string;
		algorithm?: AlgorithmId;
		/** Limit the picker to these algorithms */
		choices?: AlgorithmId[];
		/** Show the map, the search tree, or both views with a picker */
		view?: 'map' | 'tree';
		/** Draw step costs on the roads */
		showCosts?: boolean;
		/** Write each node's heuristic value under it: always, never, or only for informed searches */
		showH?: 'always' | 'never' | 'informed';
		/** Show the start-city picker */
		pickStart?: boolean;
	}

	let {
		title = 'Search on the Romania road map',
		map = romania,
		start: startProp = 'Arad',
		goal = 'Bucharest',
		algorithm: algorithmProp = 'astar',
		choices,
		view: viewProp = 'map',
		showCosts = true,
		showH: showHProp = 'informed',
		pickStart = true
	}: Props = $props();
	const uid = $props.id();

	// Local copies so the controls can change them
	// svelte-ignore state_referenced_locally
	let algorithm = $state<string>(algorithmProp);
	// svelte-ignore state_referenced_locally
	let start = $state(startProp);
	// svelte-ignore state_referenced_locally
	let view = $state<string>(viewProp);
	let limit = $state(3);
	let memory = $state(8);

	const options = $derived(
		algorithms
			.filter((a) => !choices || choices.includes(a.id))
			.map((a) => ({ value: a.id, label: a.name }))
	);
	const cities = $derived(
		Object.keys(map.nodes)
			.sort()
			.map((c) => ({ value: c, label: c }))
	);
	const info = $derived(algorithmById(algorithm as AlgorithmId));
	const showH = $derived(showHProp === 'always' || (showHProp === 'informed' && info.informed));
	const result = $derived(info.run(graphProblem(map, start, goal), { limit, memory, goal }));
	const stepper = new Stepper<SearchStep>([]);
	$effect(() => {
		stepper.setSteps(result.steps);
	});
	const s = $derived(stepper.current ?? result.steps[0]);

	const cityState = (city: string): string => {
		if (!s) return '';
		if (s.path?.includes(city)) return 'path';
		if (s.expanded === city) return 'current';
		if (s.frontier.some((e) => e.key === city) || s.back?.frontier.some((e) => e.key === city))
			return 'frontier';
		if (s.explored.includes(city) || s.back?.explored.includes(city)) return 'explored';
		return '';
	};
	const onPath = (a: string, b: string) => {
		const p = s?.path;
		if (!p) return false;
		const i = p.indexOf(a);
		return i >= 0 && (p[i + 1] === b || p[i - 1] === b);
	};

	const xs = $derived(Object.values(map.nodes).map((p) => p[0]));
	const ys = $derived(Object.values(map.nodes).map((p) => p[1]));
	// Short names (such as 0 or S) go inside larger nodes; city names go above
	const inside = $derived(Object.keys(map.nodes).every((k) => k.length <= 2));
	const r = $derived(inside ? 15 : 10);
	// City names need room at the sides; short names sit inside the nodes
	const padX = $derived(inside ? 30 : 70);
	const vb = $derived(
		`${Math.min(...xs) - padX} ${Math.min(...ys) - 30} ${Math.max(...xs) - Math.min(...xs) + padX * 2} ${Math.max(...ys) - Math.min(...ys) + 66}`
	);

	const treeNodes = $derived.by((): TreeViewNode[] => {
		if (!s) return [];
		// Local to this derivation, so it does not need to be reactive
		// eslint-disable-next-line svelte/prefer-svelte-reactivity
		const parent = new Map<string, string>();
		for (const [c, p] of s.tree) parent.set(c, p);
		const entries = new Map(s.frontier.map((e) => [e.key, e]));
		const nodes: TreeViewNode[] = [
			{ id: start, parent: null, label: start.slice(0, 3), state: cityState(start) }
		];
		for (const [c, p] of parent) {
			if (c === start) continue;
			const e = entries.get(c);
			nodes.push({
				id: c,
				parent: p,
				label: c.slice(0, 3),
				note: e ? (info.informed ? `f=${e.f}` : `g=${e.g}`) : undefined,
				state: cityState(c)
			});
		}
		return nodes;
	});

	const lowerFirst = (t: string) =>
		/^[A-Z]{2}/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1);

	const fmt = (n: number) => (Number.isFinite(n) ? String(Math.round(n * 100) / 100) : '∞');
</script>

<Figure
	{title}
	summary={`${info.name} from ${start} to ${goal}. The frontier is a ${lowerFirst(info.frontier)}. Step through to see which node is expanded, which are waiting on the frontier and which are explored.`}
	onkeydown={stepper.onkeydown}
>
	{#snippet visual()}
		{#if view === 'tree'}
			<TreeView
				nodes={treeNodes}
				label={`Search tree. ${s?.caption ?? ''}`}
				spacing={58}
				level={70}
				nodeSize={20}
			/>
		{:else}
			<svg
				class="map"
				class:big-text={inside}
				viewBox={vb}
				role="img"
				aria-label={`Road map. ${s?.caption ?? ''}`}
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
					{@const st = cityState(city)}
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
							<text class="name halo" y="-16" text-anchor="middle">{city}</text>
						{/if}
						{#if showH && map.h && map.h[city] !== undefined}
							<text class="hval halo" y={r + 14} text-anchor="middle">h={map.h[city]}</text>
						{/if}
					</g>
				{/each}
			</svg>
		{/if}
		<div class="legend" aria-hidden="true">
			<span><i class="key current"></i>Being expanded</span>
			<span><i class="key frontier"></i>On the frontier</span>
			<span><i class="key explored"></i>Explored</span>
			<span><i class="key path"></i>Solution path</span>
		</div>
	{/snippet}

	{#snippet controls()}
		{#if options.length > 1}
			<Select label="Algorithm" bind:value={algorithm} {options} />
		{/if}
		{#if pickStart}<Select label="Start" bind:value={start} options={cities} />{/if}
		<Select
			label="View"
			bind:value={view}
			options={[
				{ value: 'map', label: 'Graph' },
				{ value: 'tree', label: 'Search tree' }
			]}
		/>
		{#if algorithm === 'dls'}
			<Slider label="Depth limit l" bind:value={limit} min={0} max={8} step={1} />
		{/if}
		{#if algorithm === 'smastar'}
			<Slider label="Memory (nodes)" bind:value={memory} min={3} max={20} step={1} />
		{/if}
		<StepControls {stepper} />
		<div class="frontier">
			<p class="label">
				Frontier{#if s?.back}&nbsp;(forward){/if}{#if s?.limit !== undefined}&nbsp;· {algorithm ===
						'dls' || algorithm === 'ids'
						? 'limit'
						: 'bound'}
					{fmt(s.limit)}{/if}
			</p>
			{#if s && s.frontier.length}
				<table>
					<thead>
						<tr>
							<th>Node</th><th>g</th>{#if info.informed}<th>h</th><th>f</th>{/if}
						</tr>
					</thead>
					<tbody>
						{#each s.frontier.slice(0, 8) as e, i (e.key + i)}
							<tr>
								<td>{e.key}</td><td>{fmt(e.g)}</td>{#if info.informed}<td>{fmt(e.h)}</td><td>
										{fmt(e.f)}
									</td>{/if}
							</tr>
						{/each}
					</tbody>
				</table>
				{#if s.frontier.length > 8}<p class="more">and {s.frontier.length - 8} more</p>{/if}
			{:else}
				<p class="more">Empty</p>
			{/if}
			{#if s?.back}
				<p class="label">Frontier (backward)</p>
				<p class="more">{s.back.frontier.map((e) => e.key).join(', ') || 'Empty'}</p>
			{/if}
		</div>
	{/snippet}

	{#snippet results()}
		<p>
			<strong>Result:</strong>
			{#if result.outcome === 'found'}
				path {result.path?.join(' → ')}, cost {fmt(result.cost ?? 0)}.
			{:else if result.outcome === 'cutoff'}
				cutoff (no goal within the limit).
			{:else}
				failure.
			{/if}
			<strong>Nodes expanded:</strong>
			{result.expanded}. <strong>Largest frontier:</strong>
			{result.maxFrontier}.
		</p>
	{/snippet}

	{#snippet table()}
		<table>
			<thead><tr><th>Step</th><th>What happens</th><th>Frontier</th><th>Explored</th></tr></thead>
			<tbody>
				{#each result.steps as row, i (i)}
					<tr>
						<td>{i + 1}</td>
						<td>{row.caption}</td>
						<td>
							{row.frontier
								.map((e) => (info.informed ? `${e.key} (${fmt(e.f)})` : e.key))
								.join(', ') || 'empty'}
						</td>
						<td>{row.explored.join(', ') || 'none'}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	{/snippet}
</Figure>

<style>
	.map {
		display: block;
		width: 100%;
		height: auto;
		max-height: 26rem;
		font-family: var(--font-sans);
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

	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2) var(--space-4);
		margin-top: var(--space-2);
		font-size: var(--text-small);
		font-weight: 600;
	}

	.legend span {
		display: inline-flex;
		align-items: center;
		gap: var(--space-1);
	}

	.key {
		display: inline-block;
		width: 16px;
		height: 16px;
		border: 1px solid var(--ink-muted);
		border-radius: 2px;
		background: var(--surface);
	}

	.key.current {
		border: 2px solid var(--ink);
		background: var(--second-strong);
	}

	.key.frontier {
		border: 2px dashed var(--second-ink);
		background: var(--second-tint);
	}

	.key.explored {
		border-color: var(--first-ink);
		background: var(--first-tint);
	}

	.key.path {
		border: 2px solid var(--ink);
		background: var(--first-strong);
	}

	.frontier .label {
		font-weight: 600;
		font-size: var(--text-small);
		margin-bottom: var(--space-1);
	}

	.frontier table {
		width: 100%;
		font-size: var(--text-small);
		border-collapse: collapse;
		background: var(--surface);
	}

	.frontier th {
		background: var(--surface-muted);
		font-weight: 600;
	}

	.frontier th,
	.frontier td {
		border: var(--border-small);
		padding: 2px 6px;
		text-align: left;
	}

	.more {
		font-size: var(--text-small);
		color: var(--ink-muted);
	}
</style>
