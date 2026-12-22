<script lang="ts">
	/** The same points with all labels, no labels or a few labels. */
	import Figure from '#lib/viz/core/Figure.svelte';
	import Select from '#lib/viz/core/Select.svelte';
	import Chart from '#lib/viz/charts/Chart.svelte';
	import type { ChartContext } from '#lib/viz/charts/types';
	import Scatter from '#lib/viz/charts/Scatter.svelte';
	import DecisionRegions from '#lib/viz/charts/DecisionRegions.svelte';
	import { mulberry32, normal } from '#lib/viz/core/random';

	const g = normal(mulberry32(5));
	const data = Array.from({ length: 36 }, (_, i) => {
		const c = i % 2;
		return { x: (c ? 6.8 : 3.2) + g() * 0.85, y: (c ? 6.6 : 3.4) + g() * 0.95, c };
	});

	const views = {
		supervised: {
			label: 'Supervised',
			known: 36,
			text: 'Every point has a label. The algorithm learns a boundary between the two classes.'
		},
		unsupervised: {
			label: 'Unsupervised',
			known: 0,
			text: 'No point has a label. The algorithm sees only the positions, and it can find two groups.'
		},
		semi: {
			label: 'Semi-supervised',
			known: 4,
			text: 'Only 4 points have a label. The algorithm uses them together with the shape of all the other points.'
		}
	};
	let type = $state('supervised');
	const view = $derived(views[type as keyof typeof views]);
	const points = $derived(
		data.map((p, i) => ({
			x: p.x,
			y: p.y,
			series: i < view.known ? p.c : 4,
			label: i < view.known ? `Class ${p.c ? 'B' : 'A'}` : 'No label'
		}))
	);
	const known = $derived(points.filter((p) => p.series !== 4));
	const unknown = $derived(points.filter((p) => p.series === 4));
</script>

<Figure
	title="The same data in three types of learning"
	summary="Circles are class A and squares are class B. Small grey dots have no label."
>
	{#snippet visual()}
		<Chart
			label={`36 points. ${view.known} have labels.`}
			xDomain={[0, 10]}
			yDomain={[0, 10]}
			xLabel="Feature 1"
			yLabel="Feature 2"
		>
			{#snippet children(ctx: ChartContext)}
				{#if type === 'supervised'}
					<DecisionRegions
						{ctx}
						predict={(x, y) => (x + y > 10 ? 1 : 0)}
						xDomain={[0, 10]}
						yDomain={[0, 10]}
					/>
				{/if}
				{#each unknown as p, i (i)}
					<circle class="plain" cx={ctx.x(p.x)} cy={ctx.y(p.y)} r="5" />
				{/each}
				<Scatter {ctx} points={known} size={110} />
			{/snippet}
		</Chart>
	{/snippet}
	{#snippet controls()}
		<Select
			label="Type of learning"
			bind:value={type}
			options={Object.entries(views).map(([value, v]) => ({ value, label: v.label }))}
		/>
	{/snippet}
	{#snippet results()}
		<p aria-live="polite"><strong>{view.label}:</strong> {view.text}</p>
	{/snippet}
</Figure>

<style>
	.plain {
		fill: var(--ink-muted);
		stroke: var(--surface);
		stroke-width: 1.5;
	}
</style>
