<script lang="ts">
	/**
	 * The mascot of the site: the robot vacuum cleaner of Dust Duty. He is decoration, so screen
	 * readers skip him. He jumps, spins and shakes when a parent calls these, and keeps still
	 * when motion is reduced. The parent sets his width with --mascot.
	 */
	import Robot from '#lib/games/art/Robot.svelte';
	import type { Direction, RobotMood } from '#lib/games/types';
	import { settings } from '#lib/stores/settings.svelte';

	interface Props {
		mood?: RobotMood;
		facing?: Direction;
	}

	let { mood = 'ready', facing = 'down' }: Props = $props();
	let svg: SVGSVGElement;
	let turned = $state<Direction>();
	let busy = false;

	const TURN: Direction[] = ['right', 'up', 'left', 'down'];
	const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

	/** One move at a time. A second one that comes too early is dropped. */
	async function move(act: (lifts: Element) => Promise<unknown>) {
		const lifts = svg?.querySelector('.lifts');
		if (busy || !lifts || settings.reduceMotion) return;
		busy = true;
		await act(lifts).catch(() => {});
		turned = undefined;
		busy = false;
	}

	/** He crouches, jumps and lands softly */
	export const jump = (times = 1, height = 24) =>
		move(
			(lifts) =>
				lifts.animate(
					[
						{ transform: 'none', easing: 'ease-out' },
						{
							transform: 'scale(1.1, 0.84)',
							offset: 0.18,
							easing: 'cubic-bezier(0.2, 0.7, 0.4, 1)'
						},
						{
							transform: `translateY(${-height}px) scale(0.95, 1.06)`,
							offset: 0.5,
							easing: 'cubic-bezier(0.6, 0, 0.8, 0.4)'
						},
						{ transform: 'scale(1.1, 0.86)', offset: 0.82, easing: 'ease-out' },
						{ transform: 'none' }
					],
					{ duration: 560, iterations: times }
				).finished
		);

	/** He turns on the spot, twice */
	export const spin = () =>
		move(async () => {
			for (const way of [...TURN, ...TURN]) {
				turned = way;
				await wait(95);
			}
		});

	/** A small shiver, for a wrong answer */
	export const shake = () =>
		move(
			(lifts) =>
				lifts.animate(
					{
						transform: ['none', 'translateX(-5px)', 'translateX(5px)', 'translateX(-3px)', 'none']
					},
					{ duration: 420 }
				).finished
		);
</script>

<svg class="mascot" viewBox="-46 -54 92 86" aria-hidden="true" focusable="false" bind:this={svg}>
	<Robot {mood} facing={turned ?? facing} />
</svg>

<style>
	.mascot {
		--robot-edge: color-mix(in srgb, var(--art-metal) 75%, transparent);
		display: block;
		flex: none;
		width: var(--mascot, 60px);
		max-width: none;
		aspect-ratio: 92 / 86;
		overflow: visible;
	}

	.mascot :global(.eye) {
		transform-box: fill-box;
		transform-origin: center;
	}

	:global(:root[data-motion='full']) .mascot :global(.eye) {
		animation: blink 4600ms linear infinite;
	}

	@keyframes blink {
		0%,
		95%,
		100% {
			transform: none;
		}
		97% {
			transform: scaleY(0.1);
		}
	}

	@media print {
		.mascot {
			display: none;
		}
	}
</style>
