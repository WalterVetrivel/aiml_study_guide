<script lang="ts">
	/** Colour quantisation: k-means chooses a small palette for a picture. */
	import Figure from '#lib/viz/core/Figure.svelte';
	import Slider from '#lib/viz/core/Slider.svelte';
	import { HEIGHT, quantise, seascape, WIDTH } from './palette';

	const pixels = seascape();
	const places = pixels.map((_, i) => i);
	const colours = new Set(pixels.map(String)).size;
	const SIZES = [2, 4, 8, 16];
	let size = $state(1);
	const k = $derived(SIZES[size]);
	const result = $derived(quantise(pixels, k));
	const rgb = (c: number[]) => `rgb(${c.join(' ')})`;
</script>

{#snippet picture(label: string, colour: (i: number) => string)}
	<figure>
		<svg
			viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
			role="img"
			aria-label={label}
			shape-rendering="crispEdges"
		>
			{#each places as i (i)}
				<rect x={i % WIDTH} y={Math.floor(i / WIDTH)} width="1.02" height="1.02" fill={colour(i)} />
			{/each}
		</svg>
		<figcaption>{label}</figcaption>
	</figure>
{/snippet}

<Figure
	title="Colour quantisation"
	summary="A small picture of the sea. K-means chooses the best colours for the palette, and each pixel takes the nearest one."
>
	{#snippet visual()}
		<div class="pictures">
			{@render picture(`Original: ${colours} colours`, (i) => rgb(pixels[i]))}
			{@render picture(`After k-means: ${k} colours`, (i) => rgb(result.palette[result.index[i]]))}
		</div>
		<svg
			class="palette"
			viewBox={`0 0 ${k} 1`}
			role="img"
			aria-label={`Palette of ${k} colours`}
			preserveAspectRatio="none"
		>
			{#each result.palette as c, i (i)}
				<rect x={i} y="0" width="1.02" height="1" fill={rgb(c)} />
			{/each}
		</svg>
	{/snippet}
	{#snippet controls()}
		<Slider
			label="Number of colours K"
			bind:value={size}
			min={0}
			max={SIZES.length - 1}
			format={(v: number) => String(SIZES[v])}
		/>
	{/snippet}
	{#snippet results()}
		<p aria-live="polite">
			<strong>Bits for each pixel:</strong>
			{Math.log2(k)}, not 24. <strong>Average squared error:</strong>
			{result.error.toFixed(0)}.
		</p>
	{/snippet}
</Figure>

<style>
	.pictures {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
		gap: var(--space-3);
	}

	figure {
		margin: 0;
	}

	svg {
		display: block;
		width: 100%;
		border: var(--border-small);
	}

	figcaption {
		margin-top: var(--space-2);
		font-size: var(--text-small);
		text-align: center;
	}

	.palette {
		height: 2rem;
		margin-top: var(--space-3);
	}
</style>
