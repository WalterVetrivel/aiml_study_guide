<script lang="ts">
	/** SHAP values of one patient for the linear risk model. */
	import Figure from '#lib/viz/core/Figure.svelte';
	import Slider from '#lib/viz/core/Slider.svelte';
	import { averageScore, explain } from './risk';

	let glucose = $state(160);
	let bmi = $state(35);
	let age = $state(50);
	const e = $derived(explain({ glucose, bmi, age }));
	const signed = (v: number) => `${v < -0.004 ? '−' : '+'}${Math.abs(v).toFixed(2)}`;
	const plain = (v: number) => v.toFixed(2).replace('-', '−');
	const sum = $derived(
		[plain(averageScore), ...e.parts.map((p) => signed(p.value).replace(/^(.)/, '$1 '))].join(' ')
	);
	const MID = 300;
	const SCALE = 62;
	const biggest = $derived(
		e.parts.reduce((a, b) => (Math.abs(b.value) > Math.abs(a.value) ? b : a))
	);
</script>

<Figure
	title="Why did the model say this?"
	summary="Bars to the right push the risk up. Pale bars to the left push it down. The model and its numbers are made up for this page."
>
	{#snippet visual()}
		<svg
			viewBox="0 0 520 190"
			role="img"
			aria-label={e.parts.map((p) => `${p.label} ${signed(p.value)}`).join(', ')}
		>
			<line class="zero" x1={MID} x2={MID} y1="10" y2="160" />
			{#each e.parts as p, i (p.label)}
				{@const w = Math.abs(p.value) * SCALE}
				<text class="name" x="4" y={42 + i * 50}>{p.label}</text>
				<rect
					class:down={p.value < 0}
					x={p.value < 0 ? MID - w : MID}
					y={20 + i * 50}
					width={w}
					height="34"
				/>
				<text
					x={p.value < 0 ? MID - w - 8 : MID + w + 8}
					y={42 + i * 50}
					text-anchor={p.value < 0 ? 'end' : 'start'}
				>
					{signed(p.value)}
				</text>
			{/each}
			<text x={MID - 10} y="182" text-anchor="end">lower risk</text>
			<text x={MID + 10} y="182">higher risk</text>
		</svg>
	{/snippet}
	{#snippet controls()}
		<Slider label="Glucose" bind:value={glucose} min={80} max={200} step={5} />
		<Slider label="BMI" bind:value={bmi} min={18} max={45} />
		<Slider label="Age" bind:value={age} min={20} max={80} />
	{/snippet}
	{#snippet results()}
		<p aria-live="polite">
			<strong>Score:</strong>
			{sum} = {plain(e.score)}. <strong>Probability of diabetes:</strong>
			{e.probability.toFixed(2)}.
			{#if Math.abs(biggest.value) > 0.004}The strongest reason is: {biggest.label}.{/if}
		</p>
	{/snippet}
	{#snippet table()}
		<table>
			<thead><tr><th>Feature</th><th>SHAP value</th></tr></thead>
			<tbody>
				{#each e.parts as p (p.label)}<tr><td>{p.label}</td><td>{signed(p.value)}</td></tr>{/each}
			</tbody>
		</table>
	{/snippet}
</Figure>

<style>
	svg {
		display: block;
		width: 100%;
		max-width: 620px;
		height: auto;
		margin: 0 auto;
	}

	text {
		fill: var(--ink);
		font-size: 15px;
		font-variant-numeric: tabular-nums;
	}

	.name {
		font-weight: 600;
	}

	.zero {
		stroke: var(--ink-muted);
		stroke-width: 1.5;
	}

	rect {
		fill: var(--second-strong);
	}

	.down {
		fill: var(--first-tint);
		stroke: var(--first-ink);
		stroke-width: 2;
		stroke-dasharray: 5 3;
	}
</style>
