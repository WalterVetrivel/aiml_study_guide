<script lang="ts">
	/** The timetable, on the body of the monster. Every place is a button. */
	import { X } from '@lucide/svelte';
	import Beast from '../art/Beast.svelte';
	import StickFigure from '../art/StickFigure.svelte';
	import type { BeastMood, Pose } from '../types';
	import type { Board, Lecture, Place, Timetable } from './rules';
	import Tile from './Tile.svelte';

	interface Props {
		board: Board;
		table: Timetable;
		mood: BeastMood;
		student: Pose;
		/** The class that the student moves */
		selected?: string;
		/** Classes that break a rule */
		clashing?: string[];
		/** Places that do not fit the class */
		crossed?: Place[];
		/** The student repairs a full timetable, so the classes in it can be chosen */
		repair?: boolean;
		still?: boolean;
		onpick: (place: Place, lecture?: Lecture) => void;
	}

	let {
		board,
		table,
		mood,
		student,
		selected,
		clashing = [],
		crossed = [],
		repair = false,
		still = false,
		onpick
	}: Props = $props();

	const inPlace = (place: Place) => board.classes.find(({ id }) => table[id] === place);
</script>

<div class={['monster', { repair }]}>
	<svg class="head" viewBox="0 0 400 92" aria-hidden="true" focusable="false">
		<g transform="translate(200,90)"><Beast {mood} /></g>
		<g transform="translate(56,90) scale(0.78)"><StickFigure pose={student} /></g>
		<path class="tail" d="M352 92q34 -8 20 -52" />
	</svg>
	<div class="body">
		<table>
			<caption class="visually-hidden">The timetable</caption>
			<thead>
				<tr>
					<td></td>
					{#each board.times as time (time)}<th scope="col">{time} am</th>{/each}
				</tr>
			</thead>
			<tbody>
				{#each board.rooms as room (room)}
					<tr>
						<th scope="row">{room}</th>
						{#each board.times as time (time)}
							{@const place = `${time} ${room}` as const}
							{@const lecture = inPlace(place)}
							{@const bad = !!lecture && clashing.includes(lecture.id)}
							{@const no = !lecture && crossed.includes(place)}
							<td>
								<button
									type="button"
									class={[
										'place',
										lecture && `full ${lecture.batch}`,
										{ bad, no, on: lecture && lecture.id === selected }
									]}
									aria-pressed={repair && lecture ? lecture.id === selected : undefined}
									aria-disabled={still || (!!lecture && !repair)}
									onclick={() => !still && onpick(place, lecture)}
								>
									<span class="visually-hidden">{room} at {time}: </span>
									{#if lecture}
										<Tile {lecture} rules={repair} />
										{#if bad}<span class="mark">
												<span aria-hidden="true">!</span><span class="visually-hidden">
													, clash
												</span>
											</span>{/if}
									{:else}
										<span class="visually-hidden">empty{no ? ', does not fit' : ''}</span>
										{#if no}<X size={20} aria-hidden="true" />{/if}
									{/if}
								</button>
							</td>
						{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<svg class="feet" viewBox="0 0 400 14" aria-hidden="true" focusable="false">
		<path d="M50 0h56v6q0 8 -10 8H46q-6 -2 4 -14zM350 0h-56v6q0 8 10 8h50q6 -2 -4 -14z" />
	</svg>
</div>

<style>
	.monster {
		width: 100%;
		max-width: 620px;
		margin-inline: auto;
	}
	svg {
		display: block;
		width: 100%;
		height: auto;
	}
	.head {
		max-height: 48px;
	}
	.feet {
		display: none;
		fill: var(--second-strong);
	}
	.tail {
		fill: none;
		stroke: var(--second-strong);
		stroke-linecap: round;
		stroke-width: 11;
	}
	.body {
		padding: var(--space-1);
		border-radius: var(--radius);
		background: var(--second-strong);
	}
	table {
		width: 100%;
		margin: 0;
		border-spacing: 3px;
		border-collapse: separate;
		table-layout: fixed;
		font-size: var(--text-small);
		line-height: var(--leading-tight);
	}
	th,
	td {
		padding: 0;
		border: 0;
		background: none;
		color: var(--on-strong);
		font-weight: 700;
		text-align: center;
	}
	tr > :first-child {
		width: 34px;
	}
	.place {
		position: relative;
		display: grid;
		align-content: center;
		justify-items: center;
		width: 100%;
		height: 44px;
		padding: 2px;
		border: 2px solid transparent;
		border-radius: var(--radius);
		background: var(--surface);
		color: var(--ink);
		font: inherit;
		font-weight: 400;
		cursor: pointer;
	}
	/* These cards also have the rules of the class */
	.repair .place {
		height: 58px;
	}
	.place[aria-disabled='true'] {
		cursor: default;
	}
	.place:not([aria-disabled='true']):hover {
		border-color: var(--art-lamp);
	}
	.place:focus-visible {
		outline: 3px solid var(--art-lamp);
		outline-offset: 0;
	}
	.no {
		background: var(--surface-muted);
		color: var(--ink-muted);
	}
	.A {
		background: var(--first-tint);
	}
	.B {
		background: var(--second-tint);
	}
	.C {
		background: var(--correct-tint);
	}
	.on {
		border-color: var(--art-lamp);
		box-shadow: 0 0 0 2px var(--art-outline);
	}
	.mark {
		position: absolute;
		top: -5px;
		right: -4px;
		width: 18px;
		border-radius: 50%;
		background: var(--incorrect);
		color: var(--surface);
		font-weight: 700;
		line-height: 18px;
	}
	@media (min-width: 900px) {
		table {
			font-size: var(--text-body);
		}
		.head {
			max-height: none;
		}
		.feet {
			display: block;
		}
		.place,
		.repair .place {
			height: 74px;
		}
		tr > :first-child {
			width: 48px;
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		:global([data-motion='full']) .full {
			animation: drop var(--dur-hover) var(--spring);
		}
		:global([data-motion='full']) .tail {
			transform-origin: 352px 92px;
			animation: wag 900ms ease-in-out infinite alternate;
		}
	}
	@keyframes drop {
		from {
			transform: scale(0.7);
		}
	}
	@keyframes wag {
		to {
			transform: rotate(9deg);
		}
	}
</style>
