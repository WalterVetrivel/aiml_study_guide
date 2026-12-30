<script lang="ts">
	/** The cave from above. Rooms that the student has seen are light, and the others are dark. */
	import { Tween } from 'svelte/motion';
	import { settings } from '#lib/stores/settings.svelte';
	import CaveSign from '../art/CaveSign.svelte';
	import Explorer from '../art/Explorer.svelte';
	import type { Pose, Sign } from '../types';
	import { breeze, smell, type Cave, type Guess, type Trip, type Verdict } from './rules';

	interface Props {
		cave: Cave;
		trip: Trip;
		/** What the student proved about dark rooms */
		marks?: Record<number, Verdict>;
		/** A cave that also fits the clues, drawn with dashed lines */
		example?: Guess;
		/** The level is over, so everything is visible */
		open?: boolean;
		pose?: Pose;
		/** Dark rooms that the student can choose */
		choices?: number[];
		chosen?: number;
		onchoose?: (room: number) => void;
		/** The whole map in words. Leave it out in a picture that is only decoration. */
		label?: string;
	}

	let {
		cave,
		trip,
		marks = {},
		example,
		open = false,
		pose = 'stand',
		choices = [],
		chosen,
		onchoose,
		label
	}: Props = $props();

	const rooms = $derived(Array.from({ length: cave.cols * cave.rows }, (_, i) => i + 1));
	const place = (room: number) => ({
		x: ((room - 1) % cave.cols) * 100,
		y: Math.floor((room - 1) / cave.cols) * 100
	});
	const spot = Tween.of(() => place(trip.at), {
		duration: () => (settings.reduceMotion ? 0 : 260)
	});

	/** What is in the middle of a room */
	function middle(room: number): Sign | undefined {
		if (cave.monster === room && (trip.fed || open)) return trip.fed ? 'asleep' : 'monster';
		if (open && cave.pits.includes(room)) return marks[room] === 'pit' ? 'board' : 'pit';
		if (marks[room] === 'pit') return 'board';
		if (marks[room] === 'safe' && !trip.seen.includes(room) && room !== cave.gem) return 'safe';
		if (example?.pits.includes(room)) return 'maybe';
		if (example?.monster === room) return 'monster';
		if (cave.gem === room && !trip.seen.includes(room)) return 'gem';
	}
</script>

<div class="map">
	<svg
		viewBox={`0 0 ${cave.cols * 100} ${cave.rows * 100}`}
		role={label ? 'img' : undefined}
		aria-label={label}
		aria-hidden={label ? undefined : true}
		focusable="false"
	>
		<rect class="rock" width={cave.cols * 100} height={cave.rows * 100} />
		{#each rooms as room (room)}
			{@const { x, y } = place(room)}
			{@const lit = trip.seen.includes(room)}
			{@const sign = middle(room)}
			<g transform={`translate(${x},${y})`} class={{ lit }}>
				<rect class="floor" x="4" y="4" width="92" height="92" rx="8" />
				{#if !lit}
					<path class="stones" d="M14 78q8 -9 17 0M64 86q9 -10 20 0M70 22q7 -7 14 0" />
				{/if}
				{#if room === chosen}
					<rect class="chosen" x="6" y="6" width="88" height="88" rx="7" />
				{/if}
				<text x="13" y="31">{room}</text>
				{#if lit}
					{#if breeze(cave, room)}
						<g transform="translate(76,21) scale(0.9)"><CaveSign sign="breeze" /></g>
					{/if}
					{#if smell(cave, room)}
						<g transform="translate(22,62)"><CaveSign sign="smell" /></g>
					{/if}
					{#if cave.notes?.[room]}
						<g transform="translate(20,72) scale(0.9)"><CaveSign sign="note" /></g>
					{/if}
				{/if}
				{#if sign}
					<g transform="translate(52,56)"><CaveSign {sign} /></g>
				{/if}
			</g>
		{/each}
		<g
			transform={`translate(${spot.current.x + 56},${spot.current.y + 92}) scale(0.54)`}
			class={{ falling: !trip.seen.includes(trip.at) }}
		>
			<Explorer {pose} />
		</g>
	</svg>
	{#if onchoose}
		<div class={['rooms', `cols-${cave.cols}`]} role="group" aria-label="Dark rooms">
			{#each choices as room (room)}
				<button
					type="button"
					class={[
						`col-${((room - 1) % cave.cols) + 1}`,
						`row-${Math.floor((room - 1) / cave.cols) + 1}`
					]}
					aria-label={`Room ${room}`}
					aria-pressed={room === chosen}
					onclick={() => onchoose(room)}
				></button>
			{/each}
		</div>
	{/if}
</div>

<style>
	.map {
		position: relative;
	}
	svg {
		display: block;
		width: 100%;
		height: auto;
		border-radius: var(--radius);
	}
	.rock {
		fill: var(--art-metal-dark);
	}
	.floor {
		fill: var(--art-outline);
	}
	.lit .floor {
		fill: var(--second-tint);
	}
	.stones {
		fill: none;
		stroke: var(--art-metal-dark);
		stroke-linecap: round;
		stroke-width: 3;
		opacity: 0.6;
	}
	text {
		fill: var(--art-white);
		font-size: 23px;
		font-weight: 700;
	}
	.lit text {
		fill: var(--ink);
	}
	/* In a dark room, the lines of the explorer are white */
	.falling {
		--ink: var(--art-white);
		--surface: var(--art-outline);
	}
	.chosen {
		fill: none;
		stroke: var(--art-lamp);
		stroke-width: 6;
	}
	.rooms {
		position: absolute;
		inset: 0;
		display: grid;
		grid-template-rows: repeat(3, 1fr);
		pointer-events: none;
	}
	.cols-4 {
		grid-template-columns: repeat(4, 1fr);
	}
	.cols-5 {
		grid-template-columns: repeat(5, 1fr);
	}
	button {
		margin: 4%;
		padding: 0;
		border: 0;
		border-radius: var(--radius);
		background: none;
		cursor: pointer;
		pointer-events: auto;
		touch-action: manipulation;
	}
	button:hover {
		box-shadow: inset 0 0 0 3px var(--art-lamp);
	}
	button:focus-visible {
		outline: 3px solid var(--art-lamp);
		outline-offset: -5px;
	}
	.col-1 {
		grid-column: 1;
	}
	.col-2 {
		grid-column: 2;
	}
	.col-3 {
		grid-column: 3;
	}
	.col-4 {
		grid-column: 4;
	}
	.col-5 {
		grid-column: 5;
	}
	.row-1 {
		grid-row: 1;
	}
	.row-2 {
		grid-row: 2;
	}
	.row-3 {
		grid-row: 3;
	}
</style>
