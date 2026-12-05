<script lang="ts">
	/**
	 * k-means clustering step by step: assign each point to its nearest centroid,
	 * then move each centroid to the mean of its points. The SSE never goes up.
	 */
	import Figure from '#lib/viz/core/Figure.svelte';
	import StepControls from '#lib/viz/core/StepControls.svelte';
	import Slider from '#lib/viz/core/Slider.svelte';
	import { Stepper, type Step } from '#lib/viz/core/stepper.svelte';
	import { mulberry32, normal } from '#lib/viz/core/random';
	import Chart from '#lib/viz/charts/Chart.svelte';
	import Scatter from '#lib/viz/charts/Scatter.svelte';
	import { kMeans, type KMeansStep } from './unsupervised';

	interface Props {
		title?: string;
	}
	let { title = 'k-means clustering' }: Props = $props();

	let k = $state(3);
	let seed = $state(1);

	const data = (() => {
		const g = normal(mulberry32(42));
		const centres = [
			[2, 2],
			[7, 3],
			[4.5, 7.5]
		];
		return centres.flatMap(([cx, cy]) =>
			Array.from({ length: 14 }, () => [cx + g() * 0.9, cy + g() * 0.9])
		);
	})();

	type View = Step & KMeansStep;
	const steps = $derived.by((): View[] =>
		kMeans(data, k, mulberry32(seed)).steps.map((st, i) => ({
			...st,
			caption:
				st.phase === 'init'
					? `Pick ${k} points at random as the starting centroids. SSE = ${st.sse.toFixed(1)}.`
					: st.phase === 'assign'
						? `Assignment step (round ${Math.ceil(i / 2)}): each point joins its nearest centroid. SSE = ${st.sse.toFixed(1)}.`
						: `Update step (round ${Math.ceil(i / 2)}): each centroid moves to the mean of its points. SSE = ${st.sse.toFixed(1)}.`
		}))
	);
	const stepper = new Stepper<View>([]);
	$effect(() => {
		stepper.setSteps(steps);
	});
	const s = $derived(stepper.current ?? steps[0]);
	const points = $derived([
		...data.map((p, i) => ({
			x: p[0],
			y: p[1],
			series: s.assignments[i],
			label: `(${p[0].toFixed(1)}, ${p[1].toFixed(1)})`
		})),
		...s.centroids.map((c, j) => ({
			x: c[0],
			y: c[1],
			series: j,
			selected: true,
			label: `Centroid ${j + 1}`
		}))
	]);
</script>

<Figure
	{title}
	summary="42 points drawn around three centres. Large markers are centroids. Change k or the starting seed to see different results, including poor local minima."
	onkeydown={stepper.onkeydown}
>
	{#snippet visual()}
		<Chart
			label={`k-means. ${s?.caption ?? ''}`}
			xDomain={[-1, 10]}
			yDomain={[-1, 10.5]}
			xLabel="x₁"
			yLabel="x₂"
		>
			{#snippet children(ctx)}
				<Scatter {ctx} {points} />
			{/snippet}
		</Chart>
	{/snippet}
	{#snippet controls()}
		<Slider label="Number of clusters k" bind:value={k} min={1} max={6} step={1} />
		<Slider label="Starting seed" bind:value={seed} min={1} max={20} step={1} />
		<StepControls {stepper} />
	{/snippet}
	{#snippet results()}
		<p>Within-cluster SSE: <strong>{s.sse.toFixed(2)}</strong></p>
	{/snippet}
	{#snippet table()}
		<table>
			<thead><tr><th>Centroid</th><th>x₁</th><th>x₂</th><th>Points</th></tr></thead>
			<tbody>
				{#each s.centroids as c, j (j)}
					<tr>
						<td>{j + 1}</td><td>{c[0].toFixed(2)}</td><td>{c[1].toFixed(2)}</td><td>
							{s.assignments.filter((a) => a === j).length}
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	{/snippet}
</Figure>
