<script lang="ts">
	/**
	 * The 3D view of the valley. Three.js loads when this comes near the screen.
	 * The picture is extra: Map shows the same things and works without it.
	 */
	import { settings } from '#lib/stores/settings.svelte';
	import type { Spot, Valley } from './rules';
	import type { makeScene } from './scene';

	interface Props {
		valley: Valley;
		/** Every place where the hiker stood. They are at the last one. */
		path: Spot[];
		/** The fog is gone */
		open: boolean;
		/** Called when the device cannot show it */
		onfail: () => void;
	}

	let { valley, path, open, onfail }: Props = $props();
	let canvas = $state<HTMLCanvasElement>();
	let scene = $state.raw<ReturnType<typeof makeScene>>();

	const colour = (token: string) =>
		getComputedStyle(document.documentElement).getPropertyValue(token).trim();

	$effect(() => {
		const target = canvas;
		if (!target) return;
		const land = valley;
		let gone = false;
		let made: ReturnType<typeof makeScene> | undefined;
		const size = new ResizeObserver(() => made?.resize(target.clientWidth, target.clientHeight));
		import('./scene')
			.then(({ makeScene }) => {
				if (gone) return;
				made = makeScene(target, land, colour);
				size.observe(target);
				scene = made;
			})
			// No WebGL on this device
			.catch(() => {
				if (!gone) onfail();
			});
		return () => {
			gone = true;
			size.disconnect();
			made?.dispose();
			scene = undefined;
		};
	});

	$effect(() => scene?.walk(path, open, settings.reduceMotion ? 0 : 520));
	$effect(() => {
		void [settings.theme, settings.palette];
		scene?.repaint(colour);
	});
</script>

<canvas bind:this={canvas} aria-hidden="true" data-ready={scene ? '' : undefined}></canvas>

<style>
	canvas {
		display: block;
		width: 100%;
		height: 100%;
		background: var(--art-fog);
	}
</style>
