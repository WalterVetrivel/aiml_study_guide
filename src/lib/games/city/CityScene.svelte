<script lang="ts">
	/**
	 * The 3D view of the town. Three.js loads when this comes near the screen.
	 * The picture is extra: CityMap shows the same things and works without it.
	 */
	import { settings } from '#lib/stores/settings.svelte';
	import type { Mark, makeScene } from './scene';
	import type { Town } from './town';

	interface Props {
		town: Town;
		/** The junction where the van is */
		van: string;
		/** Where the parcel goes. It is the goal of the town if this is left out. */
		goal?: string;
		marks?: Partial<Record<string, Mark>>;
		/** Called when the device cannot show it */
		onfail?: () => void;
	}

	let { town, van, goal = town.goal, marks = {}, onfail }: Props = $props();
	let canvas = $state<HTMLCanvasElement>();
	let failed = $state(false);
	let scene = $state.raw<ReturnType<typeof makeScene>>();

	const colour = (token: string) =>
		getComputedStyle(document.documentElement).getPropertyValue(token).trim();

	$effect(() => {
		const target = canvas;
		if (!target) return;
		const map = town;
		let gone = false;
		let made: ReturnType<typeof makeScene> | undefined;
		const size = new ResizeObserver(() => made?.resize(target.clientWidth, target.clientHeight));
		const near = new IntersectionObserver(
			([entry]) => {
				if (!entry.isIntersecting) return;
				near.disconnect();
				import('./scene')
					.then(({ makeScene }) => {
						if (gone) return;
						made = makeScene(target, map, colour);
						size.observe(target);
						scene = made;
					})
					// No WebGL on this device
					.catch(() => {
						failed = true;
						onfail?.();
					});
			},
			{ rootMargin: '300px' }
		);
		near.observe(target);
		return () => {
			gone = true;
			near.disconnect();
			size.disconnect();
			made?.dispose();
			scene = undefined;
		};
	});

	$effect(() => scene?.mark(marks, goal));
	$effect(() => scene?.drive(van, settings.reduceMotion ? 0 : 650));
	$effect(() => {
		void [settings.theme, settings.palette];
		scene?.repaint(colour);
	});
</script>

<div class="city">
	<canvas bind:this={canvas} aria-hidden="true" data-ready={scene ? '' : undefined}></canvas>
	{#if failed}<p>This device cannot show the 3D town. Use the map.</p>{/if}
</div>

<style>
	.city {
		position: relative;
		overflow: hidden;
		height: 100%;
		border-radius: var(--radius);
		background: var(--sky);
	}
	canvas {
		display: block;
		width: 100%;
		height: 100%;
	}
	p {
		position: absolute;
		inset: auto var(--space-3) var(--space-3);
		margin: 0;
	}
</style>
