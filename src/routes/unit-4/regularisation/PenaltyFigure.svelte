<script lang="ts">
	/** Size of six weights under the ridge or lasso penalty. */
	import Figure from '#lib/viz/core/Figure.svelte';
	import Select from '#lib/viz/core/Select.svelte';
	import Slider from '#lib/viz/core/Slider.svelte';
	import Bars from '#lib/viz/charts/Bars.svelte';
	import { mulberry32, normal } from '#lib/viz/core/random';
	import { lassoFit, ridgeFit } from './penalty';

	const N = 24;
	const g = normal(mulberry32(17));
	const X = Array.from({ length: N }, () => Array.from({ length: 6 }, () => g()));
	const y = X.map((r) => 3 * r[0] - 2 * r[1] + g() * 1.6);

	const LEVELS = [0, 1, 2, 5, 10, 20, 40, 60, 80, 120, 200];
	let method = $state('lasso');
	let level = $state(0);
	const lambda = $derived(LEVELS[level]);
	const w = $derived((method === 'ridge' ? ridgeFit : lassoFit)(X, y, lambda).slice(1));
	const zeros = $derived(w.filter((v) => Math.abs(v) < 1e-9).length);
	const data = $derived(w.map((v, i) => ({ label: `Feature ${i + 1}`, value: Math.abs(v) })));
</script>

<Figure
	title="Weights under a penalty"
	summary="Each bar is the size of one weight, without its sign. Only features 1 and 2 are really useful."
>
	{#snippet visual()}
		<Bars
			label={`Sizes of six weights for ${method} with lambda ${lambda}`}
			{data}
			max={3.5}
			yLabel="Size of the weight"
		/>
	{/snippet}
	{#snippet controls()}
		<Select
			label="Method"
			bind:value={method}
			options={[
				{ value: 'lasso', label: 'Lasso (L1)' },
				{ value: 'ridge', label: 'Ridge (L2)' }
			]}
		/>
		<Slider
			label="Penalty λ"
			bind:value={level}
			min={0}
			max={LEVELS.length - 1}
			format={(v: number) => String(LEVELS[v])}
		/>
	{/snippet}
	{#snippet results()}
		<p aria-live="polite">
			<strong>λ = {lambda}:</strong>
			{zeros === 0
				? 'no weight is exactly 0.'
				: `${zeros} ${zeros === 1 ? 'weight is' : 'weights are'} exactly 0.`}
		</p>
	{/snippet}
	{#snippet table()}
		<table>
			<thead><tr><th>Feature</th><th>Weight</th></tr></thead>
			<tbody>
				{#each w as v, i (i)}
					<tr><td>{i + 1}</td><td>{(v || 0).toFixed(2).replace('-', '−')}</td></tr>
				{/each}
			</tbody>
		</table>
	{/snippet}
</Figure>
