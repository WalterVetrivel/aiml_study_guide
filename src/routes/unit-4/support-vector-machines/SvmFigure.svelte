<script lang="ts">
	/** A soft-margin SVM with a linear or RBF kernel. Support vectors are outlined. */
	import Figure from '#lib/viz/core/Figure.svelte';
	import Select from '#lib/viz/core/Select.svelte';
	import Chart from '#lib/viz/charts/Chart.svelte';
	import type { ChartContext } from '#lib/viz/charts/types';
	import DecisionRegions from '#lib/viz/charts/DecisionRegions.svelte';
	import Scatter from '#lib/viz/charts/Scatter.svelte';
	import Legend from '#lib/viz/charts/Legend.svelte';
	import { linearKernel, rbfKernel, svm } from '#lib/engines/ml';
	import { mulberry32 } from '#lib/viz/core/random';
	import { examPass, rings } from '#lib/data/datasets';

	const sets = {
		students: { label: 'Students (pass or fail)', points: examPass.points, from: 0, to: 10 },
		rings: { label: 'A ring around a centre', points: rings.points, from: -5, to: 5 }
	};
	let dataset = $state('students');
	let kernel = $state('linear');
	let c = $state('1');

	const set = $derived(sets[dataset as keyof typeof sets]);
	const D = $derived<[number, number]>([set.from, set.to]);
	const mid = $derived((set.from + set.to) / 2);
	const X = $derived(set.points.map((p) => [p.x1 - mid, p.x2 - mid]));
	const y = $derived(set.points.map((p) => (p.label ? 1 : -1)));
	const model = $derived(
		svm(X, y, Number(c), kernel === 'linear' ? linearKernel : rbfKernel(0.5), mulberry32(2))
	);
	const errors = $derived(X.filter((x, i) => model.decision(x) * y[i] <= 0).length);
	const margin = $derived(model.w ? 2 / Math.hypot(model.w[0], model.w[1]) : null);
	/** The hyperplane and the two margin lines, for the linear kernel */
	const lines = $derived.by(() => {
		const w = model.w;
		if (!w || Math.abs(w[1]) < 1e-6 || kernel !== 'linear' || dataset !== 'students') return [];
		return [0, 1, -1].map((level) =>
			D.map((x) => ({ x, y: mid + (level - model.b - w[0] * (x - mid)) / w[1] }))
		);
	});
</script>

<Figure
	title="Support vector machine"
	summary="Markers with a thick outline are the support vectors. The solid line is the hyperplane, and the dashed lines are the edges of the margin."
>
	{#snippet visual()}
		<Chart
			label={`${set.label}: SVM with a ${kernel} kernel and C = ${c}. ${model.support.length} support vectors, ${errors} training errors.`}
			xDomain={D}
			yDomain={D}
			xLabel={dataset === 'students' ? 'Hours of study' : 'Feature 1'}
			yLabel={dataset === 'students' ? 'Hours of sleep' : 'Feature 2'}
			height={420}
		>
			{#snippet children(ctx: ChartContext)}
				<DecisionRegions
					{ctx}
					predict={(a, b) => (model.decision([a - mid, b - mid]) >= 0 ? 0 : 1)}
					xDomain={D}
					yDomain={D}
				/>
				<svg
					x="0"
					y="0"
					width={ctx.width}
					height={ctx.height}
					viewBox={`0 0 ${ctx.width} ${ctx.height}`}
				>
					{#each lines as l, i (i)}
						<line
							class="plane"
							class:edge={i > 0}
							x1={ctx.x(l[0].x)}
							y1={ctx.y(l[0].y)}
							x2={ctx.x(l[1].x)}
							y2={ctx.y(l[1].y)}
						/>
					{/each}
				</svg>
				<Scatter
					{ctx}
					points={set.points.map((p, i) => ({
						x: p.x1,
						y: p.x2,
						series: p.label ? 0 : 1,
						selected: model.support.includes(i)
					}))}
					size={50}
				/>
			{/snippet}
		</Chart>
		<Legend
			series={dataset === 'students'
				? [{ label: 'Pass' }, { label: 'Fail' }]
				: [{ label: 'Class +1' }, { label: 'Class −1' }]}
		/>
	{/snippet}
	{#snippet controls()}
		<Select
			label="Data"
			bind:value={dataset}
			options={Object.entries(sets).map(([value, s]) => ({ value, label: s.label }))}
		/>
		<Select
			label="Kernel"
			bind:value={kernel}
			options={[
				{ value: 'linear', label: 'Linear' },
				{ value: 'rbf', label: 'RBF (Gaussian)' }
			]}
		/>
		<Select
			label="C"
			bind:value={c}
			options={['0.01', '0.1', '1', '10'].map((v) => ({ value: v, label: v }))}
		/>
	{/snippet}
	{#snippet results()}
		<p aria-live="polite">
			<strong>Training errors:</strong>
			{errors} of {set.points.length}. <strong>Support vectors:</strong>
			{model.support.length}.
			{#if margin && dataset === 'students'}<strong>Margin:</strong> {margin.toFixed(2)}.{/if}
		</p>
	{/snippet}
</Figure>

<style>
	.plane {
		stroke: var(--ink);
		stroke-width: 2.5;
	}

	.edge {
		stroke-width: 1.5;
		stroke-dasharray: 6 4;
	}
</style>
