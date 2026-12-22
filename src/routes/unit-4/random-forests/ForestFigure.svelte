<script lang="ts">
	/** The regions of a random forest, from one tree to a hundred. */
	import Figure from '#lib/viz/core/Figure.svelte';
	import Slider from '#lib/viz/core/Slider.svelte';
	import Chart from '#lib/viz/charts/Chart.svelte';
	import DecisionRegions from '#lib/viz/charts/DecisionRegions.svelte';
	import Scatter from '#lib/viz/charts/Scatter.svelte';
	import Legend from '#lib/viz/charts/Legend.svelte';
	import { examPass } from '#lib/data/datasets';
	import { mulberry32 } from '#lib/viz/core/random';
	import { growForest } from './forest';

	const rows = examPass.points.map((p) => ({ x: [p.x1, p.x2], label: p.label }));
	const SIZES = [1, 3, 5, 11, 25, 51, 101];
	let size = $state(0);
	let seed = $state(1);
	const trees = $derived(SIZES[size]);
	const forest = $derived(growForest(rows, trees, mulberry32(seed)));
	const D: [number, number] = [0, 10];
</script>

<Figure
	title="From one tree to a forest"
	summary="The shaded areas show the prediction for each place. Change the seed to make new bootstrap samples."
>
	{#snippet visual()}
		<Chart
			label={`Prediction of ${trees} ${trees === 1 ? 'tree' : 'trees'} for students by hours of study and sleep`}
			xDomain={D}
			yDomain={D}
			xLabel="Hours of study"
			yLabel="Hours of sleep"
			height={420}
		>
			{#snippet children(ctx)}
				<DecisionRegions
					{ctx}
					predict={(a: number, b: number) => (forest.vote([a, b]) >= 0.5 ? 0 : 1)}
					xDomain={D}
					yDomain={D}
				/>
				<Scatter
					{ctx}
					points={examPass.points.map((p) => ({ x: p.x1, y: p.x2, series: p.label ? 0 : 1 }))}
				/>
			{/snippet}
		</Chart>
		<Legend series={[{ label: 'Pass' }, { label: 'Fail' }]} />
	{/snippet}
	{#snippet controls()}
		<Slider
			label="Number of trees"
			bind:value={size}
			min={0}
			max={SIZES.length - 1}
			format={(v: number) => String(SIZES[v])}
		/>
		<Slider label="Seed (new samples)" bind:value={seed} min={1} max={10} />
	{/snippet}
	{#snippet results()}
		<p aria-live="polite">
			<strong>Out-of-bag error:</strong>
			{(forest.oobError * 100).toFixed(0)}%. On average, each tree did not see {(
				forest.leftOut * 100
			).toFixed(0)}% of the rows.
		</p>
	{/snippet}
</Figure>
