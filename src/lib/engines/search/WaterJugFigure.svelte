<script lang="ts">
	/**
	 * The water jug problem as a search. Choose the jug sizes and target, and an
	 * uninformed search; step through to watch the search tree grow. The jugs show
	 * the state being expanded, and the last step gives the solution path.
	 */
	import Figure from '#lib/viz/core/Figure.svelte';
	import StepControls from '#lib/viz/core/StepControls.svelte';
	import Select from '#lib/viz/core/Select.svelte';
	import { Stepper } from '#lib/viz/core/stepper.svelte';
	import TreeView, { type TreeViewNode } from '#lib/engines/tree/TreeView.svelte';
	import { algorithmById, type AlgorithmId } from './algorithms';
	import { waterJug } from './problems/puzzles';
	import type { SearchStep } from './types';

	interface Props {
		title?: string;
		preset?: 'notes' | 'textbook';
		algorithm?: 'bfs' | 'dfs';
	}

	let {
		title = 'The water jug problem',
		preset: presetProp = 'notes',
		algorithm: algProp = 'bfs'
	}: Props = $props();

	const presets = {
		notes: { a: 3, b: 5, target: 4, label: '3 L and 5 L jugs, measure 4 L' },
		textbook: { a: 4, b: 3, target: 2, label: '4 L and 3 L jugs, measure 2 L' }
	};

	// svelte-ignore state_referenced_locally
	let preset = $state<string>(presetProp);
	// svelte-ignore state_referenced_locally
	let algorithm = $state<string>(algProp);

	const cfg = $derived(presets[preset as keyof typeof presets]);
	const problem = $derived(waterJug(cfg.a, cfg.b, cfg.target));
	const result = $derived(algorithmById(algorithm as AlgorithmId).run(problem, {}));
	const stepper = new Stepper<SearchStep>([]);
	$effect(() => {
		stepper.setSteps(result.steps);
	});
	const s = $derived(stepper.current ?? result.steps[0]);

	const parse = (k: string): [number, number] => {
		const m = k.match(/\((\d+),(\d+)\)/);
		return m ? [Number(m[1]), Number(m[2])] : [0, 0];
	};
	const shown = $derived(parse(s?.path?.at(-1) ?? s?.expanded ?? '(0,0)'));

	const nodeState = (k: string) => {
		if (!s) return '';
		if (s.path?.includes(k)) return 'path';
		if (s.expanded === k) return 'current';
		if (s.frontier.some((e) => e.key === k)) return 'frontier';
		if (s.explored.includes(k)) return 'explored';
		return '';
	};

	const treeNodes = $derived.by((): TreeViewNode[] => {
		const root = '(0,0)';
		const nodes: TreeViewNode[] = [
			{ id: root, parent: null, label: '0,0', state: nodeState(root), shape: 'box' }
		];
		for (const [c, p] of s?.tree ?? []) {
			nodes.push({ id: c, parent: p, label: c.slice(1, -1), state: nodeState(c), shape: 'box' });
		}
		return nodes;
	});

	/** Actions along the solution path, recomputed from the states */
	const steps = $derived.by(() => {
		const path = result.path ?? [];
		return path.slice(1).map((k, i) => ({ state: k, action: result.actions?.[i] ?? '' }));
	});

	const jugs = $derived([
		{ name: 'A', cap: cfg.a, fill: shown[0] },
		{ name: 'B', cap: cfg.b, fill: shown[1] }
	]);
	const maxCap = $derived(Math.max(cfg.a, cfg.b));
</script>

<Figure
	{title}
	summary={`Jug A holds ${cfg.a} litres and jug B holds ${cfg.b}. Neither has markings. A state (x, y) gives the litres in A and B. The actions are fill, empty and pour one jug into the other. The goal is ${cfg.target} litres in either jug.`}
	onkeydown={stepper.onkeydown}
>
	{#snippet visual()}
		<div class="wrap">
			<svg
				class="jugs"
				viewBox="0 0 200 150"
				role="img"
				aria-label={`Jug A has ${shown[0]} litres, jug B has ${shown[1]} litres.`}
			>
				{#each jugs as j, i (j.name)}
					{@const x = 30 + i * 90}
					{@const h = (j.cap / maxCap) * 100}
					{@const fh = (j.fill / maxCap) * 100}
					<rect class="water" {x} y={125 - fh} width="50" height={fh} />
					<rect class="jug" {x} y={125 - h} width="50" height={h} />
					<text class="jname" x={x + 25} y="143" text-anchor="middle">
						{j.name}: {j.fill}/{j.cap} L
					</text>
				{/each}
			</svg>
			<div class="tree">
				<TreeView
					nodes={treeNodes}
					label={`Search tree. ${s?.caption ?? ''}`}
					spacing={44}
					level={56}
					nodeSize={13}
					boxWidth={38}
					maxScale={1.2}
				/>
			</div>
		</div>
	{/snippet}

	{#snippet controls()}
		<Select
			label="Problem"
			bind:value={preset}
			options={[
				{ value: 'notes', label: presets.notes.label },
				{ value: 'textbook', label: presets.textbook.label }
			]}
		/>
		<Select
			label="Search"
			bind:value={algorithm}
			options={[
				{ value: 'bfs', label: 'Breadth-first search' },
				{ value: 'dfs', label: 'Depth-first search' }
			]}
		/>
		<StepControls {stepper} />
		<p class="small">
			<strong>Frontier:</strong>
			{s?.frontier.map((e) => e.key).join(' ') || 'empty'}
		</p>
	{/snippet}

	{#snippet results()}
		<p>
			<strong>Solution:</strong>
			{#if result.path}
				{result.path.join(' → ')} in {result.path.length - 1} actions.
				<strong>Nodes expanded:</strong>
				{result.expanded}.
			{:else}
				none found.
			{/if}
		</p>
	{/snippet}

	{#snippet table()}
		<table>
			<thead><tr><th>Step</th><th>Action</th><th>State (A, B)</th></tr></thead>
			<tbody>
				<tr><td>0</td><td>Start</td><td>(0,0)</td></tr>
				{#each steps as r, i (i)}
					<tr><td>{i + 1}</td><td>{r.action}</td><td>{r.state}</td></tr>
				{/each}
			</tbody>
		</table>
	{/snippet}
</Figure>

<style>
	.wrap {
		display: grid;
		grid-template-columns: minmax(140px, 200px) minmax(0, 1fr);
		gap: var(--space-4);
		align-items: start;
	}

	.jugs {
		width: 100%;
		height: auto;
		font-family: var(--font-sans);
	}

	.jug {
		fill: none;
		stroke: var(--ink-muted);
		stroke-width: 2.5;
	}

	.water {
		fill: var(--seq-high);
		transition: all var(--dur-step) var(--ease);
	}

	.jname {
		font-size: 12px;
		font-weight: 600;
		fill: var(--ink);
	}

	.tree {
		overflow-x: auto;
	}

	.small {
		font-size: var(--text-small);
		overflow-wrap: anywhere;
	}

	@media (max-width: 560px) {
		.wrap {
			grid-template-columns: minmax(0, 1fr);
		}
		.jugs {
			max-width: 200px;
		}
	}
</style>
