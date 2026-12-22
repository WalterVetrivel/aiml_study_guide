<script lang="ts">
	/** One input, two tasks: predict a number with a line, or a class with a boundary. */
	import Figure from '#lib/viz/core/Figure.svelte';
	import Select from '#lib/viz/core/Select.svelte';
	import Slider from '#lib/viz/core/Slider.svelte';
	import Chart from '#lib/viz/charts/Chart.svelte';
	import type { ChartContext } from '#lib/viz/charts/types';
	import Scatter from '#lib/viz/charts/Scatter.svelte';
	import Line from '#lib/viz/charts/Line.svelte';
	import Legend from '#lib/viz/charts/Legend.svelte';
	import { leastSquares, logisticRegression } from '#lib/engines/ml';
	import { examPass, housePrices } from '#lib/data/datasets';

	let task = $state('regression');
	let area = $state(120);
	let hours = $state(6);

	const houses = housePrices.x.map((x, i) => ({ x, y: housePrices.y[i] }));
	const w = leastSquares(
		housePrices.x.map((x) => [x]),
		housePrices.y
	);
	const price = (x: number) => w[0] + w[1] * x;

	const students = examPass.points;
	const inputs = students.map((p) => [p.x1 - 5, p.x2 - 5]);
	const model = logisticRegression(
		inputs,
		students.map((p) => p.label),
		0.3,
		2000
	);
	const SLEEP = 5;
	const pass = $derived(model.predictProba([hours - 5, SLEEP - 5]) >= 0.5);
	/** Hours of sleep on the boundary for some hours of study */
	const boundary = (x: number) => 5 - (model.w[0] + model.w[1] * (x - 5)) / model.w[2];
	const line = $derived([0, 10].map((x) => ({ x, y: boundary(x) })));
</script>

<Figure
	title="Regression and classification"
	summary="Regression: the line gives a price for any area. Classification: the dashed line is the decision boundary between pass and fail. The large marker is the new input."
>
	{#snippet visual()}
		{#if task === 'regression'}
			<Chart
				label={`House price against area. The line predicts ${price(area).toFixed(0)} thousand for ${area} square metres.`}
				xDomain={[50, 190]}
				yDomain={[100, 420]}
				xLabel="Area (square metres)"
				yLabel="Price (thousands)"
			>
				{#snippet children(ctx: ChartContext)}
					<Scatter {ctx} points={houses} />
					<Line {ctx} points={[50, 190].map((x) => ({ x, y: price(x) }))} />
					<Scatter {ctx} points={[{ x: area, y: price(area), series: 1, selected: true }]} />
				{/snippet}
			</Chart>
		{:else}
			<Chart
				label={`Students by hours of study and sleep. The new student is predicted to ${pass ? 'pass' : 'fail'}.`}
				xDomain={[0, 10]}
				yDomain={[0, 10]}
				xLabel="Hours of study"
				yLabel="Hours of sleep"
			>
				{#snippet children(ctx: ChartContext)}
					<svg
						x="0"
						y="0"
						width={ctx.width}
						height={ctx.height}
						viewBox={`0 0 ${ctx.width} ${ctx.height}`}
					>
						<Line {ctx} points={line} reference />
					</svg>
					<Scatter
						{ctx}
						points={students.map((p) => ({ x: p.x1, y: p.x2, series: p.label ? 0 : 1 }))}
					/>
					<Scatter
						{ctx}
						points={[{ x: hours, y: SLEEP, series: pass ? 0 : 1, selected: true }]}
						size={110}
					/>
				{/snippet}
			</Chart>
			<Legend series={[{ label: 'Pass' }, { label: 'Fail' }]} />
		{/if}
	{/snippet}
	{#snippet controls()}
		<Select
			label="Task"
			bind:value={task}
			options={[
				{ value: 'regression', label: 'Regression: house price' },
				{ value: 'classification', label: 'Classification: pass or fail' }
			]}
		/>
		{#if task === 'regression'}
			<Slider label="Area of the new house" bind:value={area} min={60} max={180} step={5} />
		{:else}
			<Slider label="Hours of study" bind:value={hours} min={0} max={10} step={0.5} />
		{/if}
	{/snippet}
	{#snippet results()}
		<p aria-live="polite">
			<strong>Output:</strong>
			{#if task === 'regression'}
				a number. The predicted price is {price(area).toFixed(0)} thousand.
			{:else}
				a category. The prediction is “{pass ? 'pass' : 'fail'}”.
			{/if}
		</p>
	{/snippet}
</Figure>
