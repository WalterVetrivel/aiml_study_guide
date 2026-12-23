<script lang="ts">
	/** Choose a day and see each factor of the naive Bayes product. */
	import Figure from '#lib/viz/core/Figure.svelte';
	import Select from '#lib/viz/core/Select.svelte';
	import Bars from '#lib/viz/charts/Bars.svelte';
	import { categoricalNaiveBayes, playTennis } from '#lib/engines/ml';

	const values = {
		Outlook: ['Sunny', 'Overcast', 'Rain'],
		Temperature: ['Hot', 'Mild', 'Cool'],
		Humidity: ['High', 'Normal'],
		Wind: ['Weak', 'Strong']
	};
	const names = Object.keys(values) as (keyof typeof values)[];
	const day = $state({ Outlook: 'Sunny', Temperature: 'Cool', Humidity: 'High', Wind: 'Strong' });
	let smoothing = $state('0');

	const k = $derived(Number(smoothing));
	const model = $derived(categoricalNaiveBayes(playTennis, 'Play', k));
	const result = $derived(model.explain(day));
	const of = (c: string) => result.find((r) => r.c === c)!;
	const best = $derived(of('Yes').score > of('No').score ? 'Yes' : 'No');
	const total = { Yes: 9, No: 5 };
	const fraction = (f: keyof typeof values, c: 'Yes' | 'No') => {
		const n = playTennis.filter((r) => r.Play === c && r[f] === day[f]).length;
		return `${n + k}/${total[c] + k * values[f].length}`;
	};
</script>

<Figure
	title="Will the person play tennis?"
	summary="Each fraction comes from the 14 days in the table. The result for each class is the product of its column."
>
	{#snippet visual()}
		<Bars
			label={`Probability of Yes ${of('Yes').posterior.toFixed(2)}, probability of No ${of('No').posterior.toFixed(2)}`}
			data={[
				{ label: 'Yes', value: of('Yes').posterior },
				{ label: 'No', value: of('No').posterior }
			]}
			max={1}
			yLabel="Probability"
			height={260}
		/>
	{/snippet}
	{#snippet controls()}
		{#each names as f (f)}
			<Select
				label={f}
				bind:value={day[f]}
				options={values[f].map((v) => ({ value: v, label: v }))}
			/>
		{/each}
		<Select
			label="Smoothing"
			bind:value={smoothing}
			options={[
				{ value: '0', label: 'None' },
				{ value: '1', label: 'Laplace (add 1)' }
			]}
		/>
	{/snippet}
	{#snippet results()}
		<table class="factors">
			<thead><tr><th>Factor</th><th>Yes</th><th>No</th></tr></thead>
			<tbody>
				<tr><td>Prior</td><td>9/14</td><td>5/14</td></tr>
				{#each names as f (f)}
					<tr><td>{f} = {day[f]}</td><td>{fraction(f, 'Yes')}</td><td>{fraction(f, 'No')}</td></tr>
				{/each}
				<tr class="total">
					<td>Product</td><td>{of('Yes').score.toFixed(4)}</td><td>{of('No').score.toFixed(4)}</td>
				</tr>
			</tbody>
		</table>
		<p aria-live="polite">
			<strong>Answer: {best}</strong>, with probability {of(best).posterior.toFixed(2)}.
		</p>
	{/snippet}
</Figure>

<style>
	.factors {
		width: 100%;
		margin-bottom: var(--space-3);
		border-collapse: collapse;
		font-variant-numeric: tabular-nums;
	}

	.factors th,
	.factors td {
		padding: var(--space-1) var(--space-2);
		border-bottom: var(--border-small);
		text-align: left;
	}

	.total td {
		font-weight: 600;
	}
</style>
