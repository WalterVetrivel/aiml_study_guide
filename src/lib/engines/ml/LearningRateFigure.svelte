<script lang="ts">
	/** Gradient descent on J(w) = (w - 3)², one step at a time. */
	import Figure from '#lib/viz/core/Figure.svelte';
	import Slider from '#lib/viz/core/Slider.svelte';
	import StepControls from '#lib/viz/core/StepControls.svelte';
	import { Stepper, type Step } from '#lib/viz/core/stepper.svelte';
	import Chart from '#lib/viz/charts/Chart.svelte';
	import Line from '#lib/viz/charts/Line.svelte';
	import Scatter from '#lib/viz/charts/Scatter.svelte';
	import { cost, descend, slope } from './descent';

	let rate = $state(0.1);
	const fmt = (v: number) => v.toFixed(2).replace('-', '−');
	type View = Step & { w: number };
	const steps = $derived.by((): View[] =>
		descend(0, rate, 12).map((w, i, all) => ({
			w,
			caption:
				i === 0
					? `Start at w = 0. The cost is ${fmt(cost(w))} and the slope is ${fmt(slope(w))}.`
					: `Step ${i}: w = ${fmt(all[i - 1])} − ${rate} × (${fmt(slope(all[i - 1]))}) = ${fmt(w)}. The cost is ${fmt(cost(w))}.`
		}))
	);
	const stepper = new Stepper<View>([]);
	$effect(() => {
		stepper.setSteps(steps);
	});
	const X: [number, number] = [-4, 10];
	const curve = Array.from({ length: 71 }, (_, i) => ({ x: X[0] + i / 5, y: cost(X[0] + i / 5) }));
	const seen = $derived(
		steps.slice(0, stepper.index + 1).filter((s) => s.w >= X[0] && s.w <= X[1])
	);
	const verdict = $derived(
		rate > 1
			? 'Too large: the cost goes up in each step (divergence).'
			: rate > 0.6
				? 'Large: the weight jumps from side to side of the minimum.'
				: rate < 0.05
					? 'Small: the weight moves very slowly.'
					: 'Good: the weight reaches the minimum in few steps.'
	);
</script>

<Figure
	title="Effect of the learning rate"
	summary="The curve is the cost J(w) = (w − 3)². The large marker is the current weight. The lowest point is at w = 3."
	onkeydown={stepper.onkeydown}
>
	{#snippet visual()}
		<Chart
			label={`Gradient descent on a U-shaped cost. ${stepper.current?.caption ?? steps[0].caption}`}
			xDomain={X}
			yDomain={[0, 50]}
			xLabel="Weight w"
			yLabel="Cost J(w)"
		>
			{#snippet children(ctx)}
				<Line {ctx} points={curve} />
				<Line {ctx} points={seen.map((s) => ({ x: s.w, y: cost(s.w) }))} reference />
				<Scatter
					{ctx}
					points={seen.map((s, i) => ({
						x: s.w,
						y: cost(s.w),
						series: 1,
						selected: i === stepper.index
					}))}
				/>
			{/snippet}
		</Chart>
	{/snippet}
	{#snippet controls()}
		<Slider label="Learning rate α" bind:value={rate} min={0.01} max={1.1} step={0.01} />
		<StepControls {stepper} />
	{/snippet}
	{#snippet results()}
		<p aria-live="polite"><strong>Learning rate {rate}:</strong> {verdict}</p>
	{/snippet}
	{#snippet table()}
		<table>
			<thead><tr><th>Step</th><th>w</th><th>Slope</th><th>Cost</th></tr></thead>
			<tbody>
				{#each steps as s, i (i)}
					<tr>
						<td>{i}</td><td>{fmt(s.w)}</td><td>{fmt(slope(s.w))}</td><td>{fmt(cost(s.w))}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	{/snippet}
</Figure>
