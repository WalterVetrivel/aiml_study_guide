<svelte:options namespace="svg" />

<script lang="ts">
	/**
	 * The two people of Don't Get Fired. (0, 0) is the middle of the waist: the boss
	 * sits behind a desk, and the analyst stands, so only the analyst has legs.
	 */
	import type { Mood } from '../types';

	interface Props {
		who: 'boss' | 'analyst';
		mood?: Mood;
		/** The analyst carries a box of their things */
		box?: boolean;
	}

	let { who, mood = 'calm', box = false }: Props = $props();

	const brows: Record<Mood, string> = {
		calm: 'M-17 -124H-6M6 -124H17',
		happy: 'M-17 -126q5 -4 11 0M6 -126q5 -4 11 0',
		angry: 'M-18 -129L-5 -122M5 -122L18 -129',
		worried: 'M-18 -122L-6 -128M6 -128L18 -122',
		thinking: 'M-17 -123H-6M6 -129q5 -3 11 0'
	};
	const mouths: Record<Mood, string> = {
		calm: 'M-7 -93H7',
		happy: 'M-10 -96q10 12 20 0z',
		angry: 'M-9 -89q9 -8 18 0',
		worried: 'M-8 -90q4 -5 8 -1t8 -1',
		thinking: 'M-3 -92H8'
	};
</script>

<g class={who}>
	{#if who === 'analyst'}
		<path class="legs" d="M-20 -4H20L18 74H4L0 14L-4 74H-18z" />
		<path class="shoe" d="M-22 72H-4V80H-26q0 -7 4 -8zM4 72H22q4 1 4 8H4z" />
		<path class="hair" d="M-31 -112q-4 -40 31 -40t31 40l-2 24H-29z" />
	{/if}
	<path
		class="body"
		d={who === 'boss'
			? 'M-58 0V-38q2 -28 34 -32h48q32 4 34 32V0z'
			: 'M-30 2V-46q0 -22 22 -24h16q22 2 22 24V2z'}
	/>
	{#if who === 'boss'}
		<path class="shirt" d="M-16 -72L0 -34L16 -72z" /><path
			class="tie"
			d="M-6 -70H6L3 -60L8 -36L0 -26L-8 -36L-3 -60z"
		/>
		<path class="lapel" d="M-18 -71L-26 -52L-14 -50L0 -22L14 -50L26 -52L18 -71" />
	{:else}
		<path class="lanyard" d="M-10 -69L0 -34L10 -69" /><rect
			class="card"
			x="-8"
			y="-36"
			width="16"
			height="20"
			rx="2"
		/><path class="card-line" d="M-4 -29H4M-4 -23H2" />
	{/if}
	<path class="neck" d="M-9 -84H9V-70q-9 9 -18 0z" />
	<path class="skin" d="M-27 -112q0 -30 27 -30t27 30v6q-2 26 -27 28q-25 -2 -27 -28z" />
	<circle class="skin" cx="-28" cy="-109" r="6" /><circle class="skin" cx="28" cy="-109" r="6" />
	{#if who === 'boss'}
		<path class="hair" d="M-28 -112q-8 -20 6 -26q-4 12 -2 22zM28 -112q8 -20 -6 -26q4 12 2 22z" />
		<path class="hair" d="M-15 -97q7 -7 15 -3q8 -4 15 3q-7 5 -15 2q-8 3 -15 -2z" />
		<g class="glasses">
			<circle cx="-11" cy="-114" r="8.5" /><circle cx="11" cy="-114" r="8.5" /><path
				d="M-2.500 -114H2.500"
			/>
		</g>
	{:else}
		<path class="hair" d="M-29 -114q0 -34 29 -34t29 34q-2 -11 -8 -18q-20 6 -42 1q-6 7 -8 17z" />
	{/if}
	<circle
		class="eye"
		cx={mood === 'thinking' ? -8 : -11}
		cy={mood === 'thinking' ? -116 : -113}
		r="2.800"
	/>
	<circle
		class="eye"
		cx={mood === 'thinking' ? 14 : 11}
		cy={mood === 'thinking' ? -116 : -113}
		r="2.800"
	/>
	<path class="brow" d={brows[mood]} />
	<path
		class={['mouth', mood === 'happy' && 'open']}
		d={mouths[mood]}
		transform={who === 'boss' ? 'translate(0,3)' : undefined}
	/>
	{#if mood === 'worried'}
		<path class="sweat" d="M31 -138q7 10 0 13q-7 -3 0 -13z" />
	{:else if mood === 'angry'}
		<path class="anger" d="M34 -144l10 -8M38 -134l13 -2M26 -150l4 -12" />
	{/if}

	{#if box}
		<path class="leaf" d="M-14 -44q-18 -8 -12 -28q16 6 12 28q4 -26 18 -28q4 18 -18 28z" /><rect
			class="paper"
			x="6"
			y="-62"
			width="18"
			height="24"
			transform="rotate(10 15 -50)"
		/>
		<path class="carton" d="M-36 -42H36V2H-36z" /><path
			class="carton-edge"
			d="M-40 -46H40V-36H-40z"
		/><rect class="grip" x="-10" y="-28" width="20" height="7" rx="3.500" />
		<circle class="skin" cx="-36" cy="-14" r="8" /><circle class="skin" cx="36" cy="-14" r="8" />
	{:else if who === 'analyst'}
		<path
			class="sleeve"
			d={mood === 'happy'
				? 'M-26 -56L-46 -78L-42 -104M26 -56L46 -78L42 -104'
				: 'M-26 -54L-37 -18M26 -54L40 -34L22 -24'}
		/>
		{#if mood === 'happy'}
			<circle class="skin" cx="-42" cy="-108" r="7" /><circle
				class="skin"
				cx="42"
				cy="-108"
				r="7"
			/>
		{:else}
			<circle class="skin" cx="-38" cy="-13" r="7" /><rect
				class="tablet"
				x="2"
				y="-46"
				width="30"
				height="24"
				rx="3"
				transform="rotate(-8 17 -34)"
			/><path class="graph" d="M9 -29l6 -6 5 3 7 -9" /><circle
				class="skin"
				cx="30"
				cy="-22"
				r="6"
			/>
		{/if}
	{/if}
</g>

<style>
	.boss .body,
	.lapel {
		fill: var(--folder-second-back);
	}
	.lapel {
		fill: none;
		stroke: var(--folder-second-front);
		stroke-width: 3;
	}
	.analyst .body {
		fill: var(--folder-first-front);
	}
	.sleeve {
		fill: none;
		stroke: var(--folder-first-back);
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-width: 13;
	}
	.legs {
		fill: var(--folder-second-back);
	}
	.shoe,
	.tablet {
		fill: var(--art-visor);
	}
	.shirt,
	.card,
	.paper {
		fill: var(--art-white);
	}
	.tie {
		fill: var(--first-strong);
	}
	.lanyard,
	.card-line,
	.brow,
	.mouth,
	.glasses,
	.anger,
	.graph {
		fill: none;
		stroke: var(--art-hair);
		stroke-linecap: round;
		stroke-width: 3;
	}
	.lanyard {
		stroke: var(--art-lamp);
	}
	.card-line {
		stroke: var(--art-metal-dark);
		stroke-width: 2;
	}
	.graph {
		stroke: var(--art-lamp);
	}
	.glasses {
		stroke-width: 2;
	}
	.anger {
		stroke: var(--art-alarm);
		stroke-width: 4;
	}
	.skin {
		fill: var(--art-skin);
	}
	.neck {
		fill: var(--art-skin-shade);
	}
	.hair,
	.eye {
		fill: var(--art-hair);
	}
	.mouth.open {
		fill: var(--art-white);
	}
	.sweat {
		fill: var(--art-water);
	}
	.leaf {
		fill: var(--art-leaf);
	}
	.carton {
		fill: var(--art-wood);
	}
	.carton-edge {
		fill: var(--art-samosa);
	}
	.grip {
		fill: var(--art-wood-dark);
	}
</style>
