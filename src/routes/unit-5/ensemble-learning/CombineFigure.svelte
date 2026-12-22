<script lang="ts">
	/** Combine the outputs of three learners with different rules. */
	import Figure from '#lib/viz/core/Figure.svelte';
	import Select from '#lib/viz/core/Select.svelte';
	import Slider from '#lib/viz/core/Slider.svelte';
	import Bars from '#lib/viz/charts/Bars.svelte';
	import { combine, outputs, RULES, type Rule } from './combine';

	let rule = $state<Rule>('sum');
	let first = $state(0);
	// Learner 2 moves probability from class 2 to class 1
	const table = $derived([outputs[0], [first, 0.6 - first, 0.4], outputs[2]]);
	const result = $derived(
		[0, 1, 2].map((c) =>
			combine(
				table.map((row) => row[c]),
				rule
			)
		)
	);
	const winner = $derived(result.indexOf(Math.max(...result)));
	const name = $derived(RULES.find((r) => r.value === rule)?.label ?? '');
</script>

<Figure
	title="Combination rules"
	summary="The bars show the combined output for each class. Change what Learner 2 gives to Class 1."
>
	{#snippet visual()}
		<Bars
			label={`${name}: combined output for each class`}
			data={result.map((value, c) => ({ label: `Class ${c + 1}`, value }))}
			yLabel="Combined output"
			max={0.7}
			height={260}
			format={(v: number) => String(Number(v.toFixed(3)))}
		/>
	{/snippet}
	{#snippet controls()}
		<Select label="Rule" bind:value={rule} options={RULES} />
		<Slider
			label="Learner 2, output for Class 1"
			bind:value={first}
			min={0}
			max={0.6}
			step={0.1}
			format={(v: number) => v.toFixed(1)}
		/>
	{/snippet}
	{#snippet results()}
		<table>
			<thead>
				<tr>
					<th scope="col">Learner</th>
					<th scope="col">Class 1</th>
					<th scope="col">Class 2</th>
					<th scope="col">Class 3</th>
				</tr>
			</thead>
			<tbody>
				{#each table as row, j (j)}
					<tr>
						<th scope="row">{j + 1}</th>
						{#each row as v, c (c)}<td>{v.toFixed(1)}</td>{/each}
					</tr>
				{/each}
			</tbody>
		</table>
		<p aria-live="polite"><strong>Answer:</strong> Class {winner + 1}.</p>
	{/snippet}
</Figure>
