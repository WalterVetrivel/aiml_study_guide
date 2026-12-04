<script lang="ts">
	/** Filled contour bands of a function on a grid, for loss surfaces and densities. */
	import { contours } from 'd3-contour';
	import { geoPath, geoIdentity } from './geo';
	import type { ChartContext } from './types';

	interface Props {
		ctx: ChartContext;
		/** f(x, y) evaluated over the chart's domain */
		f: (x: number, y: number) => number;
		xDomain: [number, number];
		yDomain: [number, number];
		resolution?: number;
		levels?: number;
	}

	let { ctx, f, xDomain, yDomain, resolution = 60, levels = 10 }: Props = $props();

	const grid = $derived.by(() => {
		const n = resolution;
		const values = new Array<number>(n * n);
		for (let j = 0; j < n; j++) {
			for (let i = 0; i < n; i++) {
				const x = xDomain[0] + ((xDomain[1] - xDomain[0]) * i) / (n - 1);
				const y = yDomain[1] - ((yDomain[1] - yDomain[0]) * j) / (n - 1);
				values[j * n + i] = f(x, y);
			}
		}
		return values;
	});

	const bands = $derived(contours().size([resolution, resolution]).thresholds(levels)(grid));
	const path = $derived(
		geoPath(geoIdentity().scale(ctx.width / (resolution - 1), ctx.height / (resolution - 1)))
	);
	const maxValue = $derived(bands.length ? bands[bands.length - 1].value : 1);
	const minValue = $derived(bands.length ? bands[0].value : 0);
</script>

<g class="contours">
	{#each bands as band (band.value)}
		<path
			class="contour"
			d={path(band)}
			fill-opacity={0.08 + 0.6 * (1 - (band.value - minValue) / (maxValue - minValue || 1))}
		/>
	{/each}
</g>
