<script lang="ts">
	/** The town from above: the houses, the hubs, and a line from each house to its hub */
	import { Tween } from 'svelte/motion';
	import { settings } from '#lib/stores/settings.svelte';
	import House from '../art/House.svelte';
	import Pizza from '../art/Pizza.svelte';
	import { HEIGHT, letter, REACH, WIDTH, type Point } from './rules';

	interface Props {
		houses: Point[];
		hubs: number[][];
		hubOf: (number | undefined)[];
		late?: number[];
		/** The house with its own courier */
		apart?: number;
		/** Houses with a number, so that the controls can name them */
		numbered?: number[];
		/** The numbers of the chosen starts */
		chosen?: number[];
		/** The house that the question is about */
		asked?: number;
		/** Places with a number, for the question where a hub moves */
		places?: Point[];
		/** Circles as far as a pizza can go on time */
		circles?: boolean;
		/** Leaves more room for the controls on a phone */
		small?: boolean;
		label: string;
	}

	let {
		houses,
		hubs,
		hubOf,
		late = [],
		apart,
		numbered = [],
		chosen = [],
		asked,
		places = [],
		circles = false,
		small = false,
		label
	}: Props = $props();
	const S = 20;
	const flat = (points: number[][]) => points.flatMap(([x, y]) => [x * S, y * S]);
	/** The hubs slide to their new places. A new number of hubs is there at once. */
	const slide = Tween.of(() => flat(hubs), {
		duration: () => (settings.reduceMotion ? 0 : 420),
		interpolate: (a, b) => (t) =>
			a.length === b.length ? b.map((to, i) => a[i] + (to - a[i]) * t) : b
	});
	const at = (hub: number): [number, number] => [
		slide.current[2 * hub] ?? hubs[hub][0] * S,
		slide.current[2 * hub + 1] ?? hubs[hub][1] * S
	];
</script>

<svg viewBox={`0 0 ${WIDTH * S} ${HEIGHT * S}`} role="img" aria-label={label} class={{ small }}>
	<rect class="ground" width={WIDTH * S} height={HEIGHT * S} />
	<path class="river" d="M-110 170Q-50 176 0 158Q60 140 130 158T250 150T330 172T410 158T510 150" />
	<path class="road" d="M190 -10V310M-110 58H510M-110 250H510M330 -10V310M75 -10V310" />
	{#if circles}
		{#each hubs as hub, i (i)}
			<circle class="reach" cx={hub[0] * S} cy={hub[1] * S} r={REACH * S} />
		{/each}
	{/if}
	{#each houses as [x, y], i (i)}
		{@const hub = hubOf[i]}
		{#if hub !== undefined && hubs[hub]}
			{@const [hx, hy] = at(hub)}
			<path class={['line', { bad: late.includes(i) }]} d={`M${x * S} ${y * S}L${hx} ${hy}`} />
		{/if}
	{/each}
	{#if asked !== undefined}
		{#each hubs as hub, i (i)}
			<path
				class="maybe"
				d={`M${houses[asked][0] * S} ${houses[asked][1] * S}L${hub[0] * S} ${hub[1] * S}`}
			/>
		{/each}
		<circle class="ring" cx={houses[asked][0] * S} cy={houses[asked][1] * S} r="19" />
	{/if}
	{#each houses as [x, y], i (i)}
		<g transform={`translate(${x * S},${y * S})`}>
			<House hub={hubOf[i]} />
			{#if late.includes(i)}
				<g transform="translate(11,-11)">
					<circle class="alarm" r="8" /><path class="mark" d="M0 -4V1M0 4.2V4.3" />
				</g>
			{/if}
			{#if apart === i}
				<g class="scooter" transform="translate(-4,18)">
					<path d="M-14 -4H2L7 -15H13M4 -4H15" /><circle cx="-10" cy="0" r="4" /><circle
						cx="12"
						cy="0"
						r="4"
					/>
				</g>
			{/if}
		</g>
	{/each}
	{#each { length: hubs.length }, i (i)}
		<g transform={`translate(${at(i).join()})`}><Pizza letter={letter(i)} /></g>
	{/each}
	{#each places as [x, y], i (i)}
		<g transform={`translate(${x * S},${y * S})`}>
			<circle class="place" r="12" /><text y="5" text-anchor="middle">{i + 1}</text>
		</g>
	{/each}
	{#each numbered as house, i (house)}
		<g
			transform={`translate(${houses[house][0] * S},${houses[house][1] * S - 5})`}
			class={{ on: chosen.includes(house) }}
		>
			<circle class="place" r="11" /><text y="5" text-anchor="middle">{i + 1}</text>
		</g>
	{/each}
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		max-height: 31dvh;
		border-radius: var(--radius);
		background: var(--art-ground);
	}
	.small {
		max-height: 25dvh;
	}
	.ground {
		fill: var(--art-ground);
	}
	.river {
		fill: none;
		stroke: var(--art-water);
		stroke-width: 12;
		opacity: 0.55;
	}
	.road {
		fill: none;
		stroke: var(--art-metal);
		stroke-width: 7;
		opacity: 0.4;
	}
	.reach {
		fill: var(--art-white);
		fill-opacity: 0.35;
		stroke: var(--ink);
		stroke-dasharray: 3 4;
		stroke-width: 1.2;
	}
	.line {
		stroke: var(--ink);
		stroke-width: 1.8;
	}
	.bad {
		stroke: var(--incorrect);
		stroke-dasharray: 5 4;
		stroke-width: 2.4;
	}
	.maybe {
		stroke: var(--ink);
		stroke-dasharray: 4 4;
		stroke-width: 2;
	}
	.ring {
		fill: none;
		stroke: var(--first-ink);
		stroke-width: 3.5;
	}
	.alarm {
		fill: var(--art-alarm);
		stroke: var(--art-white);
		stroke-width: 1.5;
	}
	.mark {
		stroke: var(--art-white);
		stroke-linecap: round;
		stroke-width: 2.6;
	}
	.scooter {
		fill: var(--art-white);
		stroke: var(--ink);
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-width: 2.6;
	}
	.scooter path {
		fill: none;
	}
	.place {
		fill: var(--surface);
		stroke: var(--ink);
		stroke-width: 1.8;
	}
	text {
		fill: var(--ink);
		font-size: 15px;
		font-weight: 700;
	}
	.on .place {
		fill: var(--first-strong);
	}
	.on text {
		fill: var(--on-strong);
	}
	@media (min-width: 900px) {
		svg,
		.small {
			max-height: 56dvh;
		}
	}
</style>
