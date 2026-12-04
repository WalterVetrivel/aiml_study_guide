<script lang="ts">
	/** Gallery of the chart kit, each with live controls. Demo data only. */
	import Figure from '#lib/viz/core/Figure.svelte';
	import Slider from '#lib/viz/core/Slider.svelte';
	import Chart from '#lib/viz/charts/Chart.svelte';
	import Scatter from '#lib/viz/charts/Scatter.svelte';
	import Line from '#lib/viz/charts/Line.svelte';
	import Legend from '#lib/viz/charts/Legend.svelte';
	import Histogram from '#lib/viz/charts/Histogram.svelte';
	import Bars from '#lib/viz/charts/Bars.svelte';
	import Heatmap from '#lib/viz/charts/Heatmap.svelte';
	import Contours from '#lib/viz/charts/Contours.svelte';
	import DecisionRegions from '#lib/viz/charts/DecisionRegions.svelte';
	import RocCurve from '#lib/viz/charts/RocCurve.svelte';
	import { makeBins } from '#lib/viz/charts/bins';
	import { mulberry32, normal } from '#lib/viz/core/random';

	// Two-class demo data
	const rand = mulberry32(11);
	const gauss = normal(rand);
	const points = [
		...Array.from({ length: 30 }, () => ({
			x: 3 + gauss() * 1.1,
			y: 3 + gauss() * 1.1,
			series: 0
		})),
		...Array.from({ length: 30 }, () => ({
			x: 6.5 + gauss() * 1.1,
			y: 6.5 + gauss() * 1.1,
			series: 1
		}))
	];

	let angle = $state(225);
	let offset = $state(0);
	const predict = (x: number, y: number) => {
		const a = (angle * Math.PI) / 180;
		return Math.cos(a) * (x - 4.75) + Math.sin(a) * (y - 4.75) - offset > 0 ? 0 : 1;
	};
	const accuracy = $derived(
		points.filter((p) => predict(p.x, p.y) === p.series).length / points.length
	);

	// Histogram demo
	let mean = $state(50);
	let spread = $state(10);
	const base = Array.from({ length: 400 }, normal(mulberry32(3)));
	const samples = $derived(base.map((z) => mean + z * spread));
	const bins = $derived(makeBins(samples, 0, 100, 20));
	const maxCount = $derived(Math.max(...bins.map((b) => b.count)));

	// Gradient descent on a bowl
	let rate = $state(0.1);
	const loss = (x: number, y: number) => x * x + 3 * y * y;
	const path = $derived.by(() => {
		let x = -4;
		let y = 2.5;
		const out = [{ x, y }];
		for (let i = 0; i < 25; i++) {
			x = x - rate * 2 * x;
			y = y - rate * 6 * y;
			out.push({ x, y });
		}
		return out;
	});
	const curve = $derived(path.map((p, i) => ({ x: i, y: loss(p.x, p.y) })));

	// ROC demo
	const scores = Array.from({ length: 80 }, (_, i) => {
		const positive = i % 2 === 0;
		return {
			positive,
			score: Math.min(
				1,
				Math.max(0, (positive ? 0.65 : 0.35) + normal(mulberry32(100 + i))() * 0.18)
			)
		};
	});
	let threshold = $state(0.5);
	const rates = (t: number) => {
		const tp = scores.filter((s) => s.positive && s.score >= t).length;
		const fp = scores.filter((s) => !s.positive && s.score >= t).length;
		const p = scores.filter((s) => s.positive).length;
		const n = scores.length - p;
		return { tpr: tp / p, fpr: fp / n, tp, fp, fn: p - tp, tn: n - fp };
	};
	const roc = Array.from({ length: 21 }, (_, i) => rates(i / 20));
	const now = $derived(rates(threshold));
</script>

<Figure
	title="Scatter with decision regions"
	summary="Two groups of points and a straight boundary. Turn and move the boundary to see the accuracy change. Each class has its own colour and marker shape."
>
	{#snippet visual()}
		<Chart
			label="Scatter plot of two classes with a linear boundary"
			xDomain={[0, 10]}
			yDomain={[0, 10]}
			xLabel="Feature 1"
			yLabel="Feature 2"
		>
			{#snippet children(ctx)}
				<DecisionRegions {ctx} {predict} xDomain={[0, 10]} yDomain={[0, 10]} />
				<Scatter {ctx} {points} />
			{/snippet}
		</Chart>
		<Legend series={[{ label: 'Class A' }, { label: 'Class B' }]} />
	{/snippet}
	{#snippet controls()}
		<Slider
			label="Boundary angle"
			bind:value={angle}
			min={0}
			max={360}
			step={5}
			format={(v) => `${v}°`}
		/>
		<Slider label="Boundary offset" bind:value={offset} min={-3} max={3} step={0.1} />
	{/snippet}
	{#snippet results()}
		<p>
			<strong>Accuracy:</strong>
			{(accuracy * 100).toFixed(0)}% of points are on the correct side.
		</p>
	{/snippet}
	{#snippet table()}
		<table>
			<thead><tr><th>Feature 1</th><th>Feature 2</th><th>Class</th><th>Predicted</th></tr></thead>
			<tbody>
				{#each points as p, i (i)}
					<tr>
						<td>{p.x.toFixed(2)}</td><td>{p.y.toFixed(2)}</td><td>{p.series ? 'B' : 'A'}</td><td>
							{predict(p.x, p.y) ? 'B' : 'A'}
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	{/snippet}
</Figure>

<Figure
	title="Contours and a line chart: gradient descent"
	summary="Left: the loss surface as contour bands, with the path gradient descent takes. Right: the loss after each step. A large learning rate makes the path zig-zag."
>
	{#snippet visual()}
		<div class="pair">
			<Chart
				label="Contour plot of the loss with the descent path"
				xDomain={[-5, 5]}
				yDomain={[-3, 3]}
				xLabel="Weight 1"
				yLabel="Weight 2"
				width={420}
				height={340}
			>
				{#snippet children(ctx)}
					<Contours {ctx} f={loss} xDomain={[-5, 5]} yDomain={[-3, 3]} />
					<Line {ctx} points={path} series={1} />
					<Scatter {ctx} points={[{ ...path[0], series: 2, label: 'Start' }]} />
				{/snippet}
			</Chart>
			<Chart
				label="Loss against step number"
				xDomain={[0, 25]}
				yDomain={[0, Math.max(40, ...curve.map((c) => c.y))]}
				xLabel="Step"
				yLabel="Loss"
				width={420}
				height={340}
			>
				{#snippet children(ctx)}
					<Line {ctx} points={curve} />
				{/snippet}
			</Chart>
		</div>
	{/snippet}
	{#snippet controls()}
		<Slider label="Learning rate" bind:value={rate} min={0.01} max={0.32} step={0.01} />
	{/snippet}
	{#snippet results()}
		<p><strong>Loss after 25 steps:</strong> {curve[curve.length - 1].y.toFixed(4)}</p>
	{/snippet}
</Figure>

<Figure
	title="Histogram"
	summary="400 values from a normal distribution. Change the mean and spread to move and widen the bars."
>
	{#snippet visual()}
		<Chart
			label="Histogram of 400 values"
			xDomain={[0, 100]}
			yDomain={[0, Math.max(10, maxCount)]}
			xLabel="Value"
			yLabel="Count"
		>
			{#snippet children(ctx)}
				<Histogram {ctx} {bins} />
			{/snippet}
		</Chart>
	{/snippet}
	{#snippet controls()}
		<Slider label="Mean" bind:value={mean} min={20} max={80} />
		<Slider label="Spread (standard deviation)" bind:value={spread} min={3} max={20} />
	{/snippet}
</Figure>

<Figure
	title="ROC curve and confusion matrix"
	summary="Move the threshold. The highlighted point moves along the ROC curve, and the counts in the confusion matrix change."
>
	{#snippet visual()}
		<div class="pair">
			<RocCurve points={roc} current={now} />
			<Heatmap
				label="Confusion matrix"
				rows={['Actual positive', 'Actual negative']}
				cols={['Predicted positive', 'Predicted negative']}
				values={[
					[now.tp, now.fn],
					[now.fp, now.tn]
				]}
				width={420}
				height={300}
				format={(v) => String(v)}
			/>
		</div>
	{/snippet}
	{#snippet controls()}
		<Slider label="Threshold" bind:value={threshold} min={0} max={1} step={0.05} />
	{/snippet}
	{#snippet results()}
		<p>
			<strong>True positive rate:</strong>
			{now.tpr.toFixed(2)}. <strong>False positive rate:</strong>
			{now.fpr.toFixed(2)}.
		</p>
	{/snippet}
</Figure>

<Figure title="Bar chart" summary="Bars for named categories, with the value printed on each bar.">
	{#snippet visual()}
		<Bars
			label="Example feature importance"
			yLabel="Importance"
			data={[
				{ label: 'Glucose', value: 0.42 },
				{ label: 'BMI', value: 0.23 },
				{ label: 'Age', value: 0.18 },
				{ label: 'Blood pressure', value: 0.1 },
				{ label: 'Insulin', value: 0.07 }
			]}
		/>
	{/snippet}
</Figure>

<style>
	.pair {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
		gap: var(--space-4);
	}
</style>
