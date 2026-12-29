<script lang="ts">
	/** The house and the robot in it */
	import { Tween } from 'svelte/motion';
	import { settings } from '#lib/stores/settings.svelte';
	import Robot from '../art/Robot.svelte';
	import Room from '../art/Room.svelte';
	import type { RobotMood } from '../types';
	import { describe } from './levels';
	import type { House, State } from './rules';

	interface Props {
		house: House;
		state: State;
		mood: RobotMood;
	}

	let { house, state: now, mood }: Props = $props();
	const rows = $derived(Math.ceil(house.rooms.length / house.columns));
	const place = (room: number) => ({
		x: (room % house.columns) * 200,
		y: Math.floor(room / house.columns) * 170
	});
	const spot = Tween.of(() => place(now.at), {
		duration: () => (settings.reduceMotion ? 0 : 380)
	});
</script>

<svg
	class={{ tall: rows > 1 }}
	viewBox={`0 0 ${house.columns * 200} ${rows * 170}`}
	role="img"
	aria-label={describe(house, now)}
>
	{#each house.rooms as kind, room (room)}
		{@const { x, y } = place(room)}
		{@const hidden = house.dark && room !== now.at}
		<g transform={`translate(${x},${y})`}>
			<!-- The dirt of a dark room is a secret, so it is not drawn at all -->
			<Room {kind} dirt={hidden ? 0 : now.dirt[room]} dark={hidden} visited={now.visited[room]} />
			{#if house.points?.[room] && now.dirt[room]}
				<rect class="price" x="10" y="10" width="58" height="34" rx="4" />
				<text x="39" y="36" text-anchor="middle">{house.points[room]}</text>
			{/if}
		</g>
	{/each}
	<g transform={`translate(${spot.current.x + 100},${spot.current.y + 134})`}>
		<Robot {mood} facing={now.facing} />
	</g>
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		border-radius: var(--radius);
	}
	.price {
		fill: var(--second-strong);
	}
	text {
		fill: var(--on-strong);
		font-size: 26px;
		font-weight: 700;
	}

	/* A tall house and its controls fit on a phone together */
	@media (max-width: 899px) {
		.tall {
			max-height: 34dvh;
		}
	}
</style>
