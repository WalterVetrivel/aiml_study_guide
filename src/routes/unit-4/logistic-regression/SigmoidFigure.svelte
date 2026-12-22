<script lang="ts">
	/** A sigmoid over hours of study, with the cross-entropy of ten students. */
	import Figure from '#lib/viz/core/Figure.svelte';
	import Slider from '#lib/viz/core/Slider.svelte';
	import Chart from '#lib/viz/charts/Chart.svelte';
	import Line from '#lib/viz/charts/Line.svelte';
	import Scatter from '#lib/viz/charts/Scatter.svelte';
	import Legend from '#lib/viz/charts/Legend.svelte';
	import { sigmoid } from '#lib/engines/ml';
	import { bestFit, crossEntropy, students } from './students';

	const best = bestFit();
	let w = $state(0.5);
	let b = $state(-1);
	const p = (x: number) => sigmoid(w * x + b);
	const loss = $derived(crossEntropy(w, b));
	const boundary = $derived(w === 0 ? null : -b / w);
	const curve = $derived(Array.from({ length: 81 }, (_, i) => ({ x: i / 10, y: p(i / 10) })));
	const minus = (v: number, d = 1) => v.toFixed(d).replace('-', '−');
</script>

<Figure
	title="Fitting a sigmoid"
	summary="Circles at the top are students who passed. Squares at the bottom are students who failed. The curve is the predicted probability of a pass."
>
	{#snippet visual()}
		<Chart
			label={`Sigmoid with w ${w} and b ${b}. The loss is ${loss.toFixed(2)}.`}
			xDomain={[0, 8]}
			yDomain={[0, 1]}
			xLabel="Hours of study"
			yLabel="P(pass)"
		>
			{#snippet children(ctx)}
				<Line
					{ctx}
					reference
					points={[
						{ x: 0, y: 0.5 },
						{ x: 8, y: 0.5 }
					]}
				/>
				{#if boundary !== null && boundary >= 0 && boundary <= 8}
					<Line
						{ctx}
						reference
						points={[
							{ x: boundary, y: 0 },
							{ x: boundary, y: 1 }
						]}
					/>
				{/if}
				<Line {ctx} points={curve} />
				<Scatter
					{ctx}
					points={students.map((s) => ({ x: s.hours, y: s.pass, series: s.pass ? 0 : 1 }))}
					size={110}
				/>
			{/snippet}
		</Chart>
		<Legend series={[{ label: 'Pass (1)' }, { label: 'Fail (0)' }]} />
	{/snippet}
	{#snippet controls()}
		<Slider label="Weight w" bind:value={w} min={-1} max={4} step={0.1} />
		<Slider label="Bias b" bind:value={b} min={-12} max={2} step={0.2} />
		<button
			type="button"
			class="btn"
			onclick={() => {
				w = Number(best.w.toFixed(1));
				b = Number((Math.round(best.b * 5) / 5).toFixed(1));
			}}
		>
			Show the best fit
		</button>
	{/snippet}
	{#snippet results()}
		<p aria-live="polite">
			<strong>Loss:</strong>
			{loss.toFixed(2)}. The smallest possible loss is about {best.loss.toFixed(2)}.
			{#if boundary !== null && boundary >= 0 && boundary <= 8}
				The decision boundary is at {boundary.toFixed(1)} hours.
			{/if}
		</p>
	{/snippet}
	{#snippet table()}
		<table>
			<thead><tr><th>Hours</th><th>z</th><th>P(pass)</th><th>Result</th></tr></thead>
			<tbody>
				{#each students as s (s.hours)}
					<tr>
						<td>{s.hours}</td><td>{minus(w * s.hours + b)}</td><td>{p(s.hours).toFixed(2)}</td>
						<td>{s.pass ? 'Pass' : 'Fail'}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	{/snippet}
</Figure>
