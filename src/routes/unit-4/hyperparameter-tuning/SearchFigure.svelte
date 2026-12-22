<script lang="ts">
	/** Nine or more trials of grid search and random search on the same score surface. */
	import Figure from '#lib/viz/core/Figure.svelte';
	import Select from '#lib/viz/core/Select.svelte';
	import Slider from '#lib/viz/core/Slider.svelte';
	import Chart from '#lib/viz/charts/Chart.svelte';
	import Contours from '#lib/viz/charts/Contours.svelte';
	import Scatter from '#lib/viz/charts/Scatter.svelte';
	import { mulberry32 } from '#lib/viz/core/random';

	// Learning rate as a power of 10 (x) and tree depth (y)
	const X: [number, number] = [-4, 0];
	const Y: [number, number] = [1, 11];
	const score = (x: number, y: number) =>
		0.6 + 0.32 * Math.exp(-((x + 1.35) ** 2) / 0.35) - 0.0008 * (y - 6) ** 2;

	let method = $state('grid');
	let side = $state(3);
	let seed = $state(1);
	const trials = $derived.by(() => {
		if (method === 'grid') {
			const at = (i: number, [a, b]: [number, number]) => a + ((i + 0.5) / side) * (b - a);
			return Array.from({ length: side * side }, (_, i) => ({
				x: at(i % side, X),
				y: at(Math.floor(i / side), Y)
			}));
		}
		const rand = mulberry32(seed);
		return Array.from({ length: side * side }, () => ({
			x: X[0] + rand() * (X[1] - X[0]),
			y: Y[0] + rand() * (Y[1] - Y[0])
		}));
	});
	const best = $derived(
		trials.reduce((b, t, i) => (score(t.x, t.y) > score(trials[b].x, trials[b].y) ? i : b), 0)
	);
	const bestScore = $derived(score(trials[best].x, trials[best].y));
	const rates = $derived(new Set(trials.map((t) => t.x.toFixed(4))).size);
	const power = (v: number) => (Number.isInteger(v) ? String(Number((10 ** v).toFixed(4))) : '');
</script>

<Figure
	title="Grid search and random search"
	summary="Each marker is one trial. Paler areas have a higher score. The best trial has a thick outline. The scores are made up for this example."
>
	{#snippet visual()}
		<Chart
			label={`${trials.length} trials of ${method} search. The best score is ${(bestScore * 100).toFixed(0)}%.`}
			xDomain={X}
			yDomain={Y}
			xLabel="Learning rate"
			yLabel="Depth of the tree"
			height={400}
			xTicks={4}
			format={(v: number) => (v <= 0 ? power(v) : String(v))}
		>
			{#snippet children(ctx)}
				<Contours {ctx} f={score} xDomain={X} yDomain={Y} levels={8} />
				<Scatter {ctx} points={trials.map((t, i) => ({ ...t, series: 1, selected: i === best }))} />
			{/snippet}
		</Chart>
	{/snippet}
	{#snippet controls()}
		<Select
			label="Method"
			bind:value={method}
			options={[
				{ value: 'grid', label: 'Grid search' },
				{ value: 'random', label: 'Random search' }
			]}
		/>
		<Slider
			label="Number of trials"
			bind:value={side}
			min={2}
			max={6}
			format={(v) => String(v * v)}
		/>
		{#if method === 'random'}
			<Slider label="Seed (new random trials)" bind:value={seed} min={1} max={10} />
		{/if}
	{/snippet}
	{#snippet results()}
		<p aria-live="polite">
			<strong>Best score:</strong>
			{(bestScore * 100).toFixed(0)}% (the highest possible is 92%). The search tested {rates} different
			learning rates in {trials.length} trials.
		</p>
	{/snippet}
</Figure>
