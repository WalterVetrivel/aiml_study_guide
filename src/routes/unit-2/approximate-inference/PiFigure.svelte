<script lang="ts">
	/** Estimating π by Monte Carlo: the share of random points that land inside a quarter circle. */
	import Figure from '#lib/viz/core/Figure.svelte';
	import Slider from '#lib/viz/core/Slider.svelte';
	import { mulberry32 } from '#lib/viz/core/random';

	const MAX = 2000;
	const rand = mulberry32(7);
	const all = Array.from({ length: MAX }, () => {
		const x = rand();
		const y = rand();
		return { x, y, inside: x * x + y * y <= 1 };
	});

	let n = $state(200);
	const points = $derived(all.slice(0, n));
	const inside = $derived(points.filter((p) => p.inside).length);
	const estimate = (count: number) =>
		(4 * all.slice(0, count).filter((p) => p.inside).length) / count;
</script>

<Figure
	title="Estimating π with random points"
	summary="Filled circles are inside the quarter circle. Crosses are outside it."
>
	{#snippet visual()}
		<svg
			viewBox="-4 -4 308 308"
			role="img"
			aria-label={`${n} random points in a square. ${inside} are inside the quarter circle.`}
		>
			<rect class="square" width="300" height="300" />
			<path class="quarter" d="M0,300 L0,0 A300,300 0 0 1 300,300 Z" />
			{#each points as p, i (i)}
				{@const x = p.x * 300}
				{@const y = 300 - p.y * 300}
				{#if p.inside}
					<circle cx={x} cy={y} r="2.2" />
				{:else}
					<path class="cross" d={`M${x - 2.4},${y - 2.4} l4.8,4.8 m0,-4.8 l-4.8,4.8`} />
				{/if}
			{/each}
		</svg>
	{/snippet}
	{#snippet controls()}
		<Slider label="Number of points" bind:value={n} min={50} max={MAX} step={50} />
	{/snippet}
	{#snippet results()}
		<p>
			<strong>Estimate:</strong> 4 × {inside} ÷ {n} = {estimate(n).toFixed(3)}. The true value is
			3.142.
		</p>
	{/snippet}
	{#snippet table()}
		<table>
			<thead><tr><th>Points</th><th>Estimate of π</th></tr></thead>
			<tbody>
				{#each [50, 200, 500, 1000, 2000] as count (count)}
					<tr><td>{count}</td><td>{estimate(count).toFixed(3)}</td></tr>
				{/each}
			</tbody>
		</table>
	{/snippet}
</Figure>

<style>
	svg {
		display: block;
		width: 100%;
		max-width: 380px;
		height: auto;
		margin: 0 auto;
	}

	.square {
		fill: var(--surface);
		stroke: var(--ink-muted);
		stroke-width: 2;
	}

	.quarter {
		fill: var(--first-tint);
		stroke: var(--first-ink);
		stroke-width: 2;
	}

	circle {
		fill: var(--first-strong);
	}

	.cross {
		fill: none;
		stroke: var(--incorrect);
		stroke-width: 1.3;
	}
</style>
