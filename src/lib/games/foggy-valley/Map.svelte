<script lang="ts">
	/** The map of the valley from above. The contour lines show only where the hiker has been. */
	import { Tween } from 'svelte/motion';
	import { settings } from '#lib/stores/settings.svelte';
	import { contour, EDGE, type Spot, type Valley } from './rules';

	interface Props {
		valley: Valley;
		path: Spot[];
		/** The fog is gone */
		open: boolean;
		/** The next step, if the student can know it */
		next?: Spot;
		label: string;
	}

	let { valley, path, open, next, label }: Props = $props();
	const id = $props.id();
	const SIZE = 200;
	const px = (x: number) => ((x + EDGE) / (2 * EDGE)) * SIZE;
	const py = (y: number) => ((EDGE - y) / (2 * EDGE)) * SIZE;
	const line = (spots: Spot[]) =>
		spots.map(({ x, y }, i) => `${i ? 'L' : 'M'}${px(x).toFixed(1)} ${py(y).toFixed(1)}`).join('');

	const heights = [0.5, 1.5, 3.5, 7, 12, 19, 28, 40, 55, 75];
	const rings = $derived(heights.map((up) => contour(valley, up).map(line).join('')));
	const at = $derived(path[path.length - 1]);
	const hiker = Tween.of(() => at, { duration: () => (settings.reduceMotion ? 0 : 520) });
</script>

<svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={label}>
	<defs>
		<clipPath id={`${id}-seen`}>
			{#if open}
				<rect width={SIZE} height={SIZE} />
			{:else}
				{#each path as { x, y }, i (i)}
					<circle cx={px(x)} cy={py(y)} r="24" />
				{/each}
			{/if}
		</clipPath>
	</defs>
	<rect class="fog" width={SIZE} height={SIZE} />
	<g clip-path={`url(#${id}-seen)`}>
		<rect class="land" width={SIZE} height={SIZE} />
		{#each rings as d, i (i)}<path class="ring" {d} />{/each}
		<path
			class="flag"
			d={`M${px(valley.camp.x)} ${py(valley.camp.y) + 5}v-20l13 5l-13 5M${px(valley.camp.x) - 6} ${py(valley.camp.y) + 5}h12`}
		/>
	</g>
	<path class="way" d={line(path)} />
	{#each path.slice(0, -1) as { x, y }, i (i)}<circle
			class="print"
			cx={px(x)}
			cy={py(y)}
			r="3"
		/>{/each}
	{#if next}
		<path class="next" d={line([at, next])} />
		<circle class="landing" cx={px(next.x)} cy={py(next.y)} r="5" />
	{/if}
	<circle class="hiker" cx={px(hiker.current.x)} cy={py(hiker.current.y)} r="6" />
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		height: 100%;
	}
	.fog {
		fill: var(--art-fog);
	}
	.land {
		fill: var(--art-ground);
	}
	.ring {
		fill: none;
		stroke: var(--art-leaf-dark);
		stroke-width: 1.4;
	}
	.flag {
		fill: var(--art-alarm);
		stroke: var(--ink);
		stroke-width: 2;
		stroke-linejoin: round;
	}
	.way {
		fill: none;
		stroke: var(--ink);
		stroke-width: 1.5;
	}
	.print {
		fill: var(--ink);
	}
	.next,
	.landing {
		fill: none;
		stroke: var(--second-ink);
		stroke-dasharray: 4 3;
		stroke-width: 2;
	}
	.hiker {
		fill: var(--first-strong);
		stroke: var(--art-white);
		stroke-width: 2;
	}
</style>
