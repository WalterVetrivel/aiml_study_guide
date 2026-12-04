<script lang="ts">
	/**
	 * Grows a decision tree on the play-tennis table one split at a time. The table
	 * lists the score of every candidate attribute at the node being split.
	 */
	import Figure from '#lib/viz/core/Figure.svelte';
	import StepControls from '#lib/viz/core/StepControls.svelte';
	import Select from '#lib/viz/core/Select.svelte';
	import { Stepper, type Step } from '#lib/viz/core/stepper.svelte';
	import TreeView, { type TreeViewNode } from '#lib/engines/tree/TreeView.svelte';
	import {
		buildTree,
		playTennis,
		playTennisAttributes,
		scoreAttributes,
		type Criterion,
		type Row,
		type TreeNode
	} from './trees';

	interface Props {
		title?: string;
		criterion?: Criterion;
	}

	let {
		title = 'Decision tree learning on the play-tennis table',
		criterion: initial = 'id3'
	}: Props = $props();
	// svelte-ignore state_referenced_locally
	let criterion = $state<string>(initial);

	const scoreName: Record<string, string> = {
		id3: 'Information gain',
		c45: 'Gain ratio',
		cart: 'Gini reduction'
	};

	interface Grown {
		id: string;
		parent: string | null;
		edge?: string;
		node: TreeNode;
		rows: Row[];
		attrs: string[];
	}

	/** Flatten the finished tree in breadth-first order, keeping each node's rows. */
	const flat = $derived.by(() => {
		const root = buildTree(playTennis, playTennisAttributes, 'Play', {
			criterion: criterion as Criterion
		});
		const out: Grown[] = [];
		const queue: Grown[] = [
			{ id: 'n0', parent: null, node: root, rows: playTennis, attrs: playTennisAttributes }
		];
		let next = 1;
		while (queue.length) {
			const g = queue.shift()!;
			out.push(g);
			if (g.node.kind === 'split') {
				const n = g.node;
				const attrs = criterion === 'cart' ? g.attrs : g.attrs.filter((a) => a !== n.attribute);
				for (const b of n.branches) {
					const rows =
						n.value !== undefined
							? g.rows.filter((r) =>
									b.value.startsWith('=') ? r[n.attribute] === n.value : r[n.attribute] !== n.value
								)
							: g.rows.filter((r) => r[n.attribute] === b.value);
					queue.push({ id: `n${next++}`, parent: g.id, edge: b.value, node: b.child, rows, attrs });
				}
			}
		}
		return out;
	});

	type View = Step & { shown: number; focus: string };
	const steps = $derived.by((): View[] => {
		const out: View[] = [];
		flat.forEach((g, i) => {
			const yes = g.rows.filter((r) => r.Play === 'Yes').length;
			const caption =
				g.node.kind === 'leaf'
					? `${g.rows.length} examples (${yes} Yes, ${g.rows.length - yes} No) reach this branch. They are pure or nothing is left to split, so it becomes a leaf: ${g.node.label}.`
					: `${g.rows.length} examples (${yes} Yes, ${g.rows.length - yes} No). The best split is ${g.node.attribute}${g.node.value !== undefined ? ` = ${g.node.value}` : ''} with ${scoreName[criterion].toLowerCase()} ${g.node.score.toFixed(3)}.`;
			out.push({ caption, shown: i + 1, focus: g.id });
		});
		return out;
	});

	const stepper = new Stepper<View>([]);
	$effect(() => {
		stepper.setSteps(steps);
	});
	const s = $derived(stepper.current ?? steps[0]);
	const focus = $derived(flat.find((g) => g.id === s?.focus) ?? flat[0]);
	const scores = $derived(
		focus.node.kind === 'leaf'
			? []
			: scoreAttributes(focus.rows, focus.attrs, 'Play', criterion as Criterion)
	);

	const nodes = $derived(
		flat.slice(0, s?.shown ?? 1).map((g): TreeViewNode => ({
			id: g.id,
			parent: g.parent,
			edgeLabel: g.edge,
			label:
				g.node.kind === 'leaf'
					? g.node.label
					: g.node.attribute + (g.node.value !== undefined ? '?' : ''),
			note: `${g.rows.filter((r) => r.Play === 'Yes').length}+ / ${g.rows.filter((r) => r.Play === 'No').length}−`,
			shape: g.node.kind === 'leaf' ? 'square' : 'box',
			state: g.id === s?.focus ? 'current' : g.node.kind === 'leaf' ? 'path' : 'explored'
		}))
	);
</script>

<Figure
	{title}
	summary="Fourteen days of weather with the decision to play tennis or not. Each step either splits a node on its best attribute or closes it as a leaf. Notes under nodes count Yes (+) and No (−) examples."
	onkeydown={stepper.onkeydown}
>
	{#snippet visual()}
		<TreeView
			{nodes}
			label={`Decision tree. ${s?.caption ?? ''}`}
			spacing={criterion === 'cart' ? 110 : 100}
			boxWidth={100}
			level={110}
		/>
	{/snippet}
	{#snippet controls()}
		<Select
			label="Algorithm"
			bind:value={criterion}
			options={[
				{ value: 'id3', label: 'ID3 (information gain)' },
				{ value: 'c45', label: 'C4.5 (gain ratio)' },
				{ value: 'cart', label: 'CART (Gini, binary splits)' }
			]}
		/>
		<StepControls {stepper} />
	{/snippet}
	{#snippet results()}
		<table class="scores">
			<caption>{scoreName[criterion]} at the highlighted node</caption>
			<thead><tr><th>Split</th><th>Score</th></tr></thead>
			<tbody>
				{#each scores.slice(0, 6) as sc, i (sc.attribute + (sc.value ?? ''))}
					<tr class:best={i === 0}>
						<td>{sc.attribute}{sc.value !== undefined ? ` = ${sc.value}` : ''}</td>
						<td>{sc.score.toFixed(3)}</td>
					</tr>
				{:else}
					<tr><td colspan="2">No split needed</td></tr>
				{/each}
			</tbody>
		</table>
	{/snippet}
	{#snippet table()}
		<table>
			<thead>
				<tr>
					<th>Day</th><th>Outlook</th><th>Temperature</th><th>Humidity</th><th>Wind</th><th>
						Play
					</th>
				</tr>
			</thead>
			<tbody>
				{#each playTennis as r, i (i)}
					<tr class:here={focus.rows.includes(r)}>
						<td>D{i + 1}</td><td>{r.Outlook}</td><td>{r.Temperature}</td><td>{r.Humidity}</td><td>
							{r.Wind}
						</td><td>{r.Play}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	{/snippet}
</Figure>

<style>
	.scores caption {
		text-align: left;
		font-weight: 700;
		padding-bottom: 0.25rem;
	}
	.best td {
		font-weight: 800;
		background: var(--surface-muted);
	}
	.here td {
		background: var(--surface-muted);
	}
</style>
