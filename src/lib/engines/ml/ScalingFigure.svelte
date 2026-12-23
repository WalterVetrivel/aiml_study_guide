<script lang="ts">
	/** Five ages before and after normalisation and standardisation. */
	import Figure from '#lib/viz/core/Figure.svelte';
	import Select from '#lib/viz/core/Select.svelte';
	import Slider from '#lib/viz/core/Slider.svelte';
	import { normalise, standardise } from './scaling';

	let largest = $state(60);
	let method = $state('normalise');
	const ages = $derived([20, 30, 40, 50, largest]);
	const norm = $derived(normalise(ages));
	const std = $derived(standardise(ages));

	const range = $derived<[number, number]>(method === 'normalise' ? [0, 1] : [-2.5, 2.5]);
	const scaled = $derived(method === 'normalise' ? norm : std);
	const X0 = 40;
	const X1 = 520;
	const place = (v: number, [a, b]: [number, number]) => X0 + ((v - a) / (b - a)) * (X1 - X0);
	const ticks = $derived(method === 'normalise' ? [0, 0.25, 0.5, 0.75, 1] : [-2, -1, 0, 1, 2]);
	const minus = (v: number, d = 2) => v.toFixed(d).replace('-', '−');
</script>

<Figure
	title="Scaling five ages"
	summary="Each age on the top line moves to its scaled value on the bottom line. Make the largest age an outlier and see what happens to the other four."
>
	{#snippet visual()}
		<svg
			viewBox="0 0 560 220"
			role="img"
			aria-label={`Ages ${ages.join(', ')} become ${scaled.map((v) => minus(v)).join(', ')}`}
		>
			<text class="name" x={X0} y="18">Original ages</text>
			<line class="axis" x1={X0} x2={X1} y1="60" y2="60" />
			{#each [20, 60, 100, 140, 180] as t (t)}
				<line class="axis" x1={place(t, [0, 200])} x2={place(t, [0, 200])} y1="54" y2="60" />
				<text class="tick" x={place(t, [0, 200])} y="46">{t}</text>
			{/each}
			<text class="name" x={X0} y="214">
				{method === 'normalise' ? 'Normalised (0 to 1)' : 'Standardised (mean 0)'}
			</text>
			<line class="axis" x1={X0} x2={X1} y1="160" y2="160" />
			{#each ticks as t (t)}
				<line class="axis" x1={place(t, range)} x2={place(t, range)} y1="160" y2="166" />
				<text class="tick" x={place(t, range)} y="184">{String(t).replace('-', '−')}</text>
			{/each}
			{#each ages as a, i (i)}
				<line class="link" x1={place(a, [0, 200])} y1="60" x2={place(scaled[i], range)} y2="160" />
				<circle class:last={i === 4} cx={place(a, [0, 200])} cy="60" r="7" />
				<circle class:last={i === 4} cx={place(scaled[i], range)} cy="160" r="7" />
			{/each}
		</svg>
	{/snippet}
	{#snippet controls()}
		<Select
			label="Method"
			bind:value={method}
			options={[
				{ value: 'normalise', label: 'Normalisation (min-max)' },
				{ value: 'standardise', label: 'Standardisation (Z-score)' }
			]}
		/>
		<Slider label="Largest age" bind:value={largest} min={60} max={200} step={10} />
	{/snippet}
	{#snippet table()}
		<table>
			<thead><tr><th>Age</th><th>Normalised</th><th>Standardised</th></tr></thead>
			<tbody>
				{#each ages as a, i (i)}
					<tr><td>{a}</td><td>{minus(norm[i])}</td><td>{minus(std[i])}</td></tr>
				{/each}
			</tbody>
		</table>
	{/snippet}
</Figure>

<style>
	svg {
		display: block;
		width: 100%;
		height: auto;
	}

	.axis {
		stroke: var(--ink-muted);
		stroke-width: 1.5;
	}

	.link {
		stroke: var(--ink-muted);
		stroke-width: 1;
		stroke-dasharray: 4 4;
	}

	circle {
		fill: var(--second-strong);
		stroke: var(--surface);
		stroke-width: 1.5;
	}

	circle.last {
		fill: var(--first-strong);
		stroke: var(--ink);
	}

	text {
		fill: var(--ink);
	}

	.name {
		font-size: 15px;
		font-weight: 600;
	}

	.tick {
		font-size: 13px;
		text-anchor: middle;
	}
</style>
