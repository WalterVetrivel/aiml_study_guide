<svelte:options namespace="svg" />

<script lang="ts">
	/** The boss's office, 480 by 270, with both people in it */
	import type { Mood, Verdict } from '../types';
	import Person from './Person.svelte';
	import Stamp from './Stamp.svelte';

	interface Props {
		boss?: Mood;
		analyst?: Mood;
		verdict?: Verdict;
		fired?: boolean;
		/** The clock runs, the boss fumes and the analyst sweats, for the picture on the card */
		lively?: boolean;
	}

	let { boss = 'calm', analyst = 'calm', verdict, fired = false, lively = false }: Props = $props();
</script>

<g class={{ lively }}>
	<!-- The wall and floor go on past the sides, for a picture that is wider than the office -->
	<rect class="wall" x="-200" width="880" height="200" /><rect
		class="floor"
		x="-200"
		y="200"
		width="880"
		height="70"
	/><rect class="skirting" x="-200" y="196" width="880" height="6" />
	<rect class="frame" x="176" y="20" width="150" height="104" /><rect
		class="sky"
		x="182"
		y="26"
		width="138"
		height="92"
	/><circle class="sun" cx="294" cy="48" r="11" />
	<path class="far" d="M182 118V88h18V70h22v24h16V60h20v34h18V78h20v20h24v20z" /><path
		class="near"
		d="M182 118v-14h26V90h20v18h30V92h22v12h40v14z"
	/>
	<path class="bar" d="M251 26V118" />
	<rect class="board" x="24" y="26" width="112" height="70" /><path
		class="axis"
		d="M38 36V84H124"
	/><path class="up" d="M44 76L62 64L80 70L98 50L118 40" />
	<circle class="clock" cx="426" cy="46" r="21" /><g transform="translate(426,46)">
		<path class="hands hour" d="M0 0L9 6" /><path class="hands minute" d="M0 0V-13" />
	</g>
	<g class="chair"><rect x="286" y="82" width="92" height="104" rx="14" /></g>
	<g transform="translate(332,206)"><Person who="boss" mood={boss} /></g>
	<path class="desk-top" d="M206 178H462V192H206z" /><path
		class="desk"
		d="M216 192H452V258H216z"
	/><path class="panel" d="M232 204H436V246H232z" />
	<path class="phone" d="M420 178q0 -14 12 -14h12q12 0 12 14z" /><rect
		class="plate"
		x="306"
		y="166"
		width="58"
		height="13"
		rx="2"
	/><path class="plate-line" d="M316 172.500H354" />
	<path class="mug" d="M236 160h18v18h-18z" /><path class="mug-handle" d="M254 164q9 0 9 6t-9 6" />
	<g class="plant">
		<path class="leaf" d="M466 230q-26 -20 -18 -50q20 12 18 48q4 -34 12 -40v42z" />
	</g>
	<g transform="translate(112,176)">
		<Person who="analyst" mood={fired ? 'worried' : analyst} box={fired} />
	</g>
	{#if verdict}<g transform="translate(336,226)"><Stamp {verdict} /></g>{/if}
</g>

<style>
	.wall {
		fill: var(--second-tint);
	}
	.floor {
		fill: var(--surface-muted);
	}
	.skirting,
	.bar,
	.frame {
		fill: var(--surface);
		stroke: var(--surface);
	}
	.bar {
		stroke-width: 5;
	}
	.sky {
		fill: var(--sky);
	}
	.sun {
		fill: var(--day-star);
	}
	.far {
		fill: var(--hill-1);
	}
	.near {
		fill: var(--hill-2);
	}
	.board,
	.clock {
		fill: var(--art-white);
	}
	.clock {
		stroke: var(--folder-second-back);
		stroke-width: 5;
	}
	.axis,
	.up,
	.hands,
	.mug-handle {
		fill: none;
		stroke: var(--art-metal-dark);
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-width: 3;
	}
	.up {
		stroke: var(--first-strong);
		stroke-width: 5;
	}
	.hands {
		stroke: var(--art-outline);
	}
	.chair {
		fill: var(--art-visor);
	}
	.desk-top {
		fill: var(--art-wood);
	}
	.desk {
		fill: var(--art-wood-dark);
	}
	.panel {
		fill: var(--art-wood);
		opacity: 0.35;
	}
	.phone {
		fill: var(--art-visor);
	}
	.plate {
		fill: var(--art-lamp);
	}
	.plate-line {
		stroke: var(--art-outline);
		stroke-width: 3;
	}
	.mug {
		fill: var(--first-strong);
	}
	.mug-handle {
		stroke: var(--first-strong);
		stroke-width: 4;
	}
	.leaf {
		fill: var(--art-leaf);
	}

	@media (prefers-reduced-motion: no-preference) {
		:global([data-motion='full']) .lively .minute {
			animation: turn 12s linear infinite;
		}
		:global([data-motion='full']) .lively :global(.boss) {
			animation: fume 1.6s ease-in-out infinite;
		}
		:global([data-motion='full']) .lively :global(.anger) {
			transform-box: fill-box;
			transform-origin: 0 100%;
			animation: flare 800ms ease-in-out infinite alternate;
		}
		:global([data-motion='full']) .lively :global(.sweat) {
			animation: drip 2.4s ease-in infinite;
		}
	}

	@keyframes turn {
		to {
			transform: rotate(360deg);
		}
	}
	@keyframes fume {
		0%,
		50%,
		100% {
			transform: none;
		}
		60%,
		80% {
			transform: translateX(-2px);
		}
		70%,
		90% {
			transform: translateX(2px);
		}
	}
	@keyframes flare {
		from {
			opacity: 0.45;
			transform: scale(0.8);
		}
	}
	@keyframes drip {
		0%,
		30% {
			opacity: 1;
			transform: none;
		}
		80%,
		100% {
			opacity: 0;
			transform: translateY(26px);
		}
	}
</style>
