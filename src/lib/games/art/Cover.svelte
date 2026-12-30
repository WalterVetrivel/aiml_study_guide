<script lang="ts">
	/** The picture of a game on its card, 320 by 180. Decorative: the card has the name. */
	import type { GameId } from '../games';
	import Animal from './Animal.svelte';
	import Beast from './Beast.svelte';
	import Camp from './Camp.svelte';
	import CaveSign from './CaveSign.svelte';
	import Explorer from './Explorer.svelte';
	import Hiker from './Hiker.svelte';
	import House from './House.svelte';
	import Mango from './Mango.svelte';
	import Office from './Office.svelte';
	import Pizza from './Pizza.svelte';
	import Robot from './Robot.svelte';
	import Room from './Room.svelte';
	import Samosa from './Samosa.svelte';
	import StickFigure from './StickFigure.svelte';
	import Van from './Van.svelte';

	let { game }: { game: GameId } = $props();
	const blocks = [
		[0, 62, 48],
		[52, 36, 40],
		[96, 74, 34],
		[134, 48, 46],
		[184, 82, 38],
		[226, 56, 44],
		[274, 30, 46]
	];
	/** The timetable of the monster: a column, a row and a colour */
	const tiles: [number, number, string][] = [
		[0, 0, 'lecture-1'],
		[1, 0, 'empty'],
		[2, 0, 'lecture-2'],
		[0, 1, 'empty'],
		[1, 1, 'lecture-1'],
		[2, 1, 'empty']
	];
</script>

<svg viewBox="0 0 320 180" aria-hidden="true" focusable="false">
	{#if game === 'dust-duty'}
		<g transform="translate(-18,-45) scale(1.32)"><Room kind="living" dirt={2} /></g><g
			transform="translate(236,-45) scale(1.32)"
		>
			<Room kind="kitchen" />
		</g>
		<g transform="translate(128,146) scale(1.15)"><Robot mood="cleaning" facing="right" /></g>
	{:else if game === 'city-courier'}
		<rect class="sky" width="320" height="180" /><circle class="sun" cx="262" cy="34" r="15" />
		{#each blocks as [x, y, w], i (x)}
			<rect class={`block-${i % 3}`} {x} {y} width={w} height="110" />
			{#each [0, 1, 2] as r (r)}<path
					class="windows"
					d={`M${x + 9} ${y + 14 + r * 20}h8M${x + w - 17} ${y + 14 + r * 20}h8`}
				/>{/each}
		{/each}
		<rect class="grass" y="128" width="320" height="10" /><rect
			class="road"
			y="138"
			width="320"
			height="42"
		/><path class="lines" d="M0 159H352" />
		<g transform="translate(120,158) scale(1.05)"><Van driving /></g>
		<g class="place">
			<path class="pin" d="M254 142q-24 -30 -24 -48a24 24 0 0 1 48 0q0 18 -24 48z" /><circle
				class="hole"
				cx="254"
				cy="94"
				r="9"
			/>
		</g>
	{:else if game === 'stick-detective'}
		<rect class="wall" width="320" height="180" /><rect
			class="floor"
			y="142"
			width="320"
			height="38"
		/>
		{#each [112, 152, 192, 232, 272] as x, i (x)}
			<g transform={`translate(${x},${i === 2 ? 166 : 150}) scale(${i === 2 ? 1.05 : 0.9})`}>
				<g class={i === 2 ? 'caught' : `person p${i}`}>
					<StickFigure
						pose={(['stand', 'shrug', 'caught', 'think', 'wave'] as const)[i]}
						tone={i === 2 ? 'guilty' : 'plain'}
						clues={i === 2 ? ['crumbs'] : []}
					/>
				</g>
			</g>
		{/each}
		<g transform="translate(50,170) scale(1.25)">
			<g class="detective"><StickFigure detective pose="step" /></g>
		</g>
		<g transform="translate(262,34) scale(0.62)"><Samosa count={1} /></g>
	{:else if game === 'orchard-duel'}
		<rect class="sky" width="320" height="180" /><circle class="sun" cx="40" cy="36" r="17" />
		<path class="block-0" d="M0 128Q90 88 180 118T320 104V180H0z" />
		<path class="trunk" d="M146 162Q156 120 150 84L118 58M152 108Q168 88 204 60M152 92V44" />
		<g class="crown">
			<circle cx="112" cy="52" r="36" /><circle cx="160" cy="36" r="38" />
			<circle cx="208" cy="54" r="35" />
		</g>
		<path class="trunk thin" d="M152 100L118 58M152 108L204 60M152 92V38" />
		<rect class="grass" y="156" width="320" height="24" />
		{#each [[104, 74], [156, 66], [212, 78]] as [x, y], i (x)}
			<g transform={`translate(${x},${y})`}><g class={`fruit p${i}`}><Mango /></g></g>
		{/each}
		<g transform="translate(66,170) scale(0.95)">
			<g class="detective"><StickFigure pose="wave" /></g>
		</g>
		<g transform="translate(258,152) scale(0.95)"><Robot mood="thinking" facing="left" /></g>
	{:else if game === 'timetable-tamer'}
		<rect class="wall" width="320" height="180" /><rect
			class="floor"
			y="142"
			width="320"
			height="38"
		/>
		<g class="beast">
			<path class="hide" d="M146 164v10h26v-10zM248 164v10h26v-10z" />
			<path class="tail" d="M286 150q30 2 24 -30" />
			<rect class="hide" x="128" y="72" width="164" height="94" rx="10" />
			{#each tiles as [x, y, kind], i (i)}
				<rect class={kind} x={138 + x * 49} y={82 + y * 38} width="46" height="34" rx="4" />
			{/each}
			<path class="note" d="M146 94h22M146 103h30M244 94h22M244 103h30M195 132h22M195 141h30" />
			<g transform="translate(210,76) scale(0.92)"><Beast mood="angry" /></g>
		</g>
		<g class="card">
			<rect class="lecture-3" x="82" y="44" width="42" height="30" rx="4" />
			<path class="note" d="M89 55h18M89 64h26" />
		</g>
		<g transform="translate(74,170) scale(1.15)">
			<g class="detective"><StickFigure pose="wave" /></g>
		</g>
	{:else if game === 'cave-of-clues'}
		<rect class="rock" width="320" height="180" />
		<path class="dark" d="M0 180V70Q20 14 90 26Q150 -8 214 20Q300 10 320 76V180z" />
		<path class="beam" d="M92 74L320 30V168H92z" />
		<path class="rock" d="M120 0l12 34l12 -34zM196 0l9 26l9 -26zM268 0l13 40l13 -40z" />
		<rect class="rock" y="156" width="320" height="24" />
		<g transform="translate(168,150) scale(0.95)"><CaveSign sign="pit" /></g>
		<g class="card"><g transform="translate(236,104) scale(1.15)"><CaveSign sign="gem" /></g></g>
		<g transform="translate(286,136) scale(0.8)">
			<g class="caught"><CaveSign sign="monster" /></g>
		</g>
		<g transform="translate(66,168) scale(1.05)">
			<g class="lamplight detective"><Explorer pose="step" /></g>
		</g>
	{:else if game === 'foggy-valley'}
		<rect class="sky" width="320" height="180" /><circle class="sun" cx="270" cy="36" r="17" />
		<path class="block-1" d="M150 180L236 44L290 120L320 92V180z" />
		<path class="grass" d="M0 58Q70 72 120 118T230 160T320 138V180H0z" />
		<g transform="translate(250,160) scale(0.72)"><Camp /></g>
		<g class="mist">
			<circle cx="166" cy="152" r="26" /><circle cx="200" cy="164" r="30" />
			<circle cx="240" cy="174" r="26" /><circle cx="296" cy="168" r="28" />
			<circle cx="150" cy="176" r="26" />
		</g>
		<g transform="translate(62,80) scale(0.68)"><g class="detective"><Hiker pose="step" /></g></g>
	{:else if game === 'twenty-questions'}
		<rect class="wall" width="320" height="180" />
		<g transform="translate(62,42) scale(0.72)"><Animal name="cow" /></g>
		<g transform="translate(260,44) scale(0.72)"><Animal name="parrot" /></g>
		<g transform="translate(50,136) scale(0.72)"><Animal name="penguin" /></g>
		<g transform="translate(268,136) scale(0.72)"><Animal name="lion" /></g>
		<g class="card">
			<rect class="ask" x="110" y="24" width="100" height="126" rx="10" />
			<text x="160" y="124" text-anchor="middle">?</text>
		</g>
	{:else if game === 'pizza-hubs'}
		<rect class="town" width="320" height="180" />
		<path class="street" d="M-10 96H330M112 -10V190M236 -10V190" />
		{#each [[40, 40], [84, 132], [46, 140], [150, 36], [282, 40], [276, 136], [206, 146]] as [x, y], i (i)}
			<path class="route" d={`M${x} ${y}L160 94`} />
		{/each}
		{#each [[40, 40], [84, 132], [46, 140], [150, 36], [282, 40], [276, 136], [206, 146]] as [x, y], i (i)}
			<g transform={`translate(${x},${y}) scale(1.5)`}><House hub={i % 3} /></g>
		{/each}
		<g transform="translate(160,94) scale(2.5)"><g class="card"><Pizza /></g></g>
	{:else}
		<g transform="translate(-22,-8) scale(0.74)">
			<Office boss="angry" analyst="worried" lively />
		</g>
	{/if}
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		height: auto;
		border-radius: var(--radius);
	}
	.sky {
		fill: var(--sky);
	}
	.sun {
		fill: var(--day-star);
	}
	.block-0 {
		fill: var(--hill-1);
	}
	.block-1 {
		fill: var(--hill-2);
	}
	.block-2 {
		fill: var(--folder-second-back);
	}
	.windows {
		stroke: var(--art-lamp);
		stroke-width: 9;
	}
	.grass {
		fill: var(--art-leaf);
	}
	.road {
		fill: var(--art-road);
	}
	.lines {
		stroke: var(--art-road-line);
		stroke-dasharray: 18 14;
		stroke-width: 3;
	}
	.pin {
		fill: var(--first-strong);
	}
	.hole {
		fill: var(--art-white);
	}
	.wall {
		fill: var(--second-tint);
	}
	.trunk {
		fill: none;
		stroke: var(--art-wood-dark);
		stroke-linecap: round;
		stroke-width: 16;
	}
	.thin {
		stroke-width: 7;
	}
	.crown {
		fill: var(--art-leaf);
	}
	.rock {
		fill: var(--art-metal-dark);
	}
	.dark {
		fill: var(--art-outline);
	}
	.beam {
		fill: var(--art-lamp);
		opacity: 0.28;
	}
	.lamplight {
		--ink: var(--art-white);
		--surface: var(--art-outline);
	}
	.ask {
		fill: var(--second-strong);
	}
	text {
		fill: var(--on-strong);
		font-size: 100px;
		font-weight: 700;
	}
	.town {
		fill: var(--art-ground);
	}
	.street {
		stroke: var(--art-metal);
		stroke-width: 12;
		opacity: 0.5;
	}
	.route {
		stroke: var(--ink);
		stroke-width: 2.5;
	}
	.mist {
		fill: var(--art-fog);
	}
	.hide {
		fill: var(--second-strong);
	}
	.tail {
		fill: none;
		stroke: var(--second-strong);
		stroke-linecap: round;
		stroke-width: 10;
	}
	.empty {
		fill: var(--surface);
	}
	.lecture-1 {
		fill: var(--first-strong);
	}
	.lecture-2 {
		fill: var(--art-leaf-dark);
	}
	.lecture-3 {
		fill: var(--first-strong);
	}
	.note {
		stroke: var(--art-white);
		stroke-width: 4;
	}
	.floor {
		fill: var(--surface-muted);
	}

	/* A little life in every picture. The robot has its own in Robot.svelte. */
	@media (prefers-reduced-motion: no-preference) {
		:global([data-motion='full']) .lines {
			animation: pass 900ms linear infinite;
		}
		:global([data-motion='full']) .place {
			animation: bounce 900ms ease-in-out infinite alternate;
		}
		:global([data-motion='full']) .detective {
			animation: look 2.4s ease-in-out infinite alternate;
		}
		:global([data-motion='full']) .fruit {
			transform-origin: 0 -22px;
			animation: swing 1.6s ease-in-out infinite alternate;
		}
		:global([data-motion='full']) .person {
			animation: sway 1.8s ease-in-out infinite alternate;
		}
		:global([data-motion='full']) .beast {
			animation: tremble 160ms linear infinite alternate;
		}
		:global([data-motion='full']) .card {
			animation: bounce 900ms ease-in-out infinite alternate;
		}
		:global([data-motion='full']) .mist {
			animation: drift 3.4s ease-in-out infinite alternate;
		}
		:global([data-motion='full']) .p1 {
			animation-delay: -600ms;
		}
		:global([data-motion='full']) .p3 {
			animation-delay: -1.2s;
		}
		:global([data-motion='full']) .p4 {
			animation-delay: -1.6s;
		}
		:global([data-motion='full']) .caught {
			animation: tremble 140ms linear infinite alternate;
		}
	}

	@keyframes pass {
		to {
			transform: translateX(-32px);
		}
	}
	@keyframes drift {
		to {
			transform: translateX(-16px);
		}
	}
	@keyframes bounce {
		to {
			transform: translateY(-7px);
		}
	}
	@keyframes look {
		from {
			transform: rotate(-3deg);
		}
		to {
			transform: translateX(7px) rotate(5deg);
		}
	}
	@keyframes sway {
		from {
			transform: rotate(-2deg);
		}
		to {
			transform: rotate(2deg);
		}
	}
	@keyframes swing {
		from {
			transform: rotate(-9deg);
		}
		to {
			transform: rotate(9deg);
		}
	}
	@keyframes tremble {
		from {
			transform: translateX(-0.8px);
		}
		to {
			transform: translateX(0.8px);
		}
	}
</style>
