<script lang="ts">
	/** Training and test error of a polynomial as its degree grows. */
	import Figure from '#lib/viz/core/Figure.svelte';
	import Slider from '#lib/viz/core/Slider.svelte';
	import Chart from '#lib/viz/charts/Chart.svelte';
	import Line from '#lib/viz/charts/Line.svelte';
	import Scatter from '#lib/viz/charts/Scatter.svelte';
	import Legend from '#lib/viz/charts/Legend.svelte';
	import { fitPolynomial, test, train } from './polynomial';

	const fits = Array.from({ length: 9 }, (_, i) => fitPolynomial(i + 1));
	const best = fits.reduce((b, f, i) => (f.testError < fits[b].testError ? i : b), 0) + 1;
	let degree = $state(1);
	const fit = $derived(fits[degree - 1]);
	const grid = Array.from({ length: 101 }, (_, i) => i / 100);
	const Y: [number, number] = [-2, 2];
	const clip = (y: number) => Math.max(Y[0], Math.min(Y[1], y));
	const curve = $derived(fit.predict(grid).map((y, i) => ({ x: grid[i], y: clip(y) })));
	const verdict = $derived(
		degree < 3
			? 'Underfitting: both errors are high.'
			: fit.testError > 2 * fits[best - 1].testError
				? 'Overfitting: the training error is very low, but the test error is high.'
				: 'A good fit: both errors are low.'
	);
</script>

<Figure
	title="Underfitting and overfitting"
	summary="Circles are the training points and squares are the test points. The model sees only the circles."
>
	{#snippet visual()}
		<Chart
			label={`Polynomial of degree ${degree}. Training error ${fit.trainError.toFixed(3)}, test error ${fit.testError.toFixed(3)}.`}
			xDomain={[0, 1]}
			yDomain={Y}
			xLabel="x"
			yLabel="y"
		>
			{#snippet children(ctx)}
				<Line {ctx} points={curve} />
				<Scatter {ctx} points={train} />
				<Scatter {ctx} points={test.map((p) => ({ ...p, series: 1 }))} />
			{/snippet}
		</Chart>
		<Legend series={[{ label: 'Training data' }, { label: 'Test data' }]} />
	{/snippet}
	{#snippet controls()}
		<Slider label="Degree of the polynomial" bind:value={degree} min={1} max={9} />
	{/snippet}
	{#snippet results()}
		<p aria-live="polite">
			<strong>Training error (MSE):</strong>
			{fit.trainError.toFixed(3)}. <strong>Test error (MSE):</strong>
			{fit.testError.toFixed(3)}. {verdict}
		</p>
	{/snippet}
	{#snippet table()}
		<table>
			<thead><tr><th>Degree</th><th>Training error</th><th>Test error</th></tr></thead>
			<tbody>
				{#each fits as f, i (i)}
					<tr>
						<td>{i + 1}</td><td>{f.trainError.toFixed(3)}</td><td>{f.testError.toFixed(3)}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	{/snippet}
</Figure>
