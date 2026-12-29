<svelte:options namespace="svg" />

<script lang="ts" module>
	import type { Clue, Pose, Tone } from '../types';

	const arms: Record<Pose, string> = {
		stand: 'M0 -64L-15 -40M0 -64L15 -40',
		step: 'M0 -64L-17 -46M0 -64L16 -48',
		wave: 'M0 -64L-15 -40M0 -64L16 -72L22 -92',
		shrug: 'M0 -62L-14 -50L-25 -62M0 -62L14 -50L25 -62',
		think: 'M0 -62L-14 -46L4 -44M0 -62L15 -56L9 -72',
		caught: 'M0 -62L-17 -70L-20 -92M0 -62L17 -70L20 -92',
		cheer: 'M0 -64L-22 -88M0 -64L22 -88'
	};
	const legs: Record<Pose, string> = {
		stand: 'M0 -36L-10 0M0 -36L10 0',
		step: 'M0 -36L-16 -2M0 -36L8 -18L16 0',
		wave: 'M0 -36L-10 0M0 -36L10 0',
		shrug: 'M0 -36L-11 0M0 -36L11 0',
		think: 'M0 -36L-9 0M0 -36L9 0',
		caught: 'M0 -36L-9 -18L-6 0M0 -36L9 -18L6 0',
		cheer: 'M0 -36L-15 -5M0 -36L15 -5'
	};
	/** Where the right hand is */
	const hand: Record<Pose, [number, number]> = {
		stand: [15, -40],
		step: [16, -48],
		wave: [22, -92],
		shrug: [25, -62],
		think: [9, -72],
		caught: [20, -92],
		cheer: [22, -88]
	};
</script>

<script lang="ts">
	/** One student in the crowd of Stick Detective, 100 tall. (0, 0) is between the feet. */
	interface Props {
		pose?: Pose;
		tone?: Tone;
		clues?: Clue[];
		/** The detective has a hat and a magnifying glass */
		detective?: boolean;
	}

	let { pose = 'stand', tone = 'plain', clues = [], detective = false }: Props = $props();
	const mouth = $derived(
		pose === 'caught'
			? 'M-4 -76a4 4 0 0 1 8 0a4 4 0 0 1 -8 0'
			: tone === 'guilty' || clues.includes('fever')
				? 'M-5 -76q5 -5 10 0'
				: pose === 'shrug' || pose === 'think'
					? 'M-4 -77H5'
					: 'M-5 -79q5 6 10 0'
	);
</script>

<g class={['figure', tone]}>
	<path class="limb" d={`M0 -70V-36${legs[pose]}${arms[pose]}`} />
	<circle class={['head', clues.includes('fever') && 'hot']} cy="-85" r="15" />
	<circle class="dot" cx="-5" cy="-88" r="2" />
	<circle class="dot" cx="5" cy="-88" r="2" />
	<path class="mouth" d={mouth} />
	{#if detective}
		<path class="hat" d="M-22 -95q22 8 44 0l-6 -5q-2 -17 -16 -15q-14 -2 -16 15z" />
		<path class="band" d="M-15 -101q15 5 30 0v4q-15 5 -30 0z" />
		<g transform={`translate(${hand[pose].join()})`}>
			<path class="handle" d="M0 0l7 -9" /><circle class="lens" cx="14" cy="-18" r="11" />
		</g>
	{/if}
	{#if clues.includes('samosa')}
		<path
			class="samosa"
			transform={`translate(${hand[pose].join()})`}
			d="M-9 5L1 -13L11 5q-10 4 -20 0z"
		/>
	{/if}
	{#if clues.includes('crumbs')}
		<path
			class="crumbs"
			d="M-8 -73h4v4h-4zM5 -71h4v4h-4zM-5 -62h4v4h-4zM3 -56h4v4h-4zM-7 -50h3v3h-3zM9 -80h3v3h-3z"
		/>
	{/if}
	{#if clues.includes('oil')}
		<path
			class="oil"
			transform={`translate(${hand[pose].join()})`}
			d="M0 -4q6 8 0 11q-6 -3 0 -11zM8 4q5 6 0 9q-5 -3 0 -9z"
		/>
	{/if}
	{#if clues.includes('fever')}
		<path class="tube" d="M4 -76L19 -69" /><circle class="bulb" cx="20" cy="-68" r="4" />
	{/if}
</g>

<style>
	.limb,
	.mouth,
	.handle,
	.tube {
		fill: none;
		stroke: var(--figure);
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-width: 5;
	}
	.figure {
		--figure: var(--ink);
	}
	.match {
		--figure: var(--second-ink);
	}
	.guilty {
		--figure: var(--first-ink);
	}
	.out {
		--figure: var(--edge);
		opacity: 0.55;
	}
	.head {
		fill: var(--surface);
		stroke: var(--figure);
		stroke-width: 4.5;
	}
	.match .head {
		fill: var(--second-tint);
	}
	.guilty .head,
	.head.hot {
		fill: var(--first-tint);
	}
	.dot {
		fill: var(--figure);
	}
	.mouth {
		stroke-width: 2.5;
	}
	.hat {
		fill: var(--art-wood-dark);
	}
	.band {
		fill: var(--art-samosa);
	}
	.lens {
		fill: var(--second-tint);
		stroke: var(--art-metal-dark);
		stroke-width: 4;
		fill-opacity: 0.7;
	}
	.handle {
		stroke: var(--art-wood-dark);
	}
	.samosa,
	.crumbs {
		fill: var(--art-samosa);
		stroke: var(--art-samosa-dark);
		stroke-linejoin: round;
		stroke-width: 1.5;
	}
	.oil {
		fill: var(--art-samosa);
		stroke: var(--art-samosa-dark);
	}
	.tube {
		stroke: var(--art-metal);
		stroke-width: 4;
	}
	.bulb {
		fill: var(--art-alarm);
	}
</style>
