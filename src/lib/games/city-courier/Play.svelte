<script lang="ts">
	/** One level of City Courier. For each parcel: choose an algorithm, watch it search, drive. Then puzzles and the result. */
	import { onDestroy, tick } from 'svelte';
	import { ArrowRight, FastForward, Map as MapIcon, PackageCheck, Truck } from '@lucide/svelte';
	import type { SearchResult } from '#lib/engines/search';
	import { progress, type StarCount } from '#lib/stores/games.svelte';
	import { settings } from '#lib/stores/settings.svelte';
	import CityMap from '../city/CityMap.svelte';
	import CityScene from '../city/CityScene.svelte';
	import { exits } from '../city/town';
	import type { Direction } from '../types';
	import { arrowKey } from '../ui/arrowKey';
	import DPad from '../ui/DPad.svelte';
	import LevelFrame from '../ui/LevelFrame.svelte';
	import Meter from '../ui/Meter.svelte';
	import PuzzleCard from '../ui/PuzzleCard.svelte';
	import Result from '../ui/Result.svelte';
	import { choiceText, levels, marksOf, minutes, reason, type Marks } from './levels';
	import { deliver, drive, goalOf, search, start, type Choice, type State } from './rules';

	let { number }: { number: number } = $props();
	// The page makes a new copy of this for each level
	// svelte-ignore state_referenced_locally
	const level = levels[number - 1];
	const { town } = level;
	const parcels = level.stops.length - 1;

	let phase = $state<'choose' | 'search' | 'drive' | 'late' | 'puzzle' | 'result'>('choose');
	let now = $state.raw<State>(start(level));
	let found = $state.raw<SearchResult>();
	/** The step of the search that the map shows */
	let step = $state(0);
	let message = $state(level.brief);
	let puzzle = $state(0);
	let allRight = $state(true);
	/** On a phone, the 3D street and the map take turns */
	let street = $state(true);
	let canStreet = $state(true);
	/** Room for both pictures */
	let width = $state(0);
	const both = $derived(width >= 560);
	let timer: ReturnType<typeof setTimeout> | undefined;
	let pad = $state<HTMLElement>();
	let main = $state<HTMLButtonElement>();

	const asked = $derived(phase === 'puzzle' ? level.puzzles[puzzle].map : undefined);
	const van = $derived(asked?.from ?? now.at);
	const goal = $derived(asked?.to ?? goalOf(level, now));
	const marks = $derived.by((): Marks => {
		if (asked) return asked.marks;
		if (phase === 'choose' || !found) return {};
		return marksOf(found.steps[step]);
	});
	const roads = $derived(exits(town, now.at));
	const ways = $derived(phase === 'drive' ? (Object.keys(roads) as Direction[]) : []);
	const there = $derived(phase === 'drive' && now.at === goal);
	const used = $derived(level.clock - now.left);
	const reached = $derived(used <= level.best);
	const onStreet = $derived(street && canStreet && phase === 'drive');

	const label = $derived.by(() => {
		const open = Object.entries(exits(town, van)).map(
			([way, { to, cost }]) => `${way} to ${to}, ${minutes(cost)}`
		);
		const route = phase === 'drive' && found?.path ? ` The route is ${found.path.join(', ')}.` : '';
		return `Map of the town. The van is at ${van}. The parcel goes to ${goal}. Roads from ${van}: ${open.join('; ')}.${route}`;
	});

	const say = (text: string) => (message = text);
	const left = (state: State) => `${minutes(state.left)} left.`;

	/* Searching */
	function choose(choice: Choice) {
		const { result, next } = search(level, now, choice);
		found = result;
		step = 0;
		phase = 'search';
		say(`${choiceText[choice].name} looks for a route from ${now.at} to ${goal}.`);
		pending = next;
		if (settings.reduceMotion) return arrive();
		void tick().then(() => main?.focus({ preventScroll: true }));
		const pace = Math.max(110, Math.min(350, 4500 / result.steps.length));
		const forward = () => {
			if (step >= result.steps.length - 1) return arrive();
			step += 1;
			timer = setTimeout(forward, step === result.steps.length - 1 ? 700 : pace);
		};
		timer = setTimeout(forward, pace);
	}
	let pending: State | undefined;

	/** The search is over. Its time comes off the clock, and the student drives. */
	function arrive() {
		clearTimeout(timer);
		if (!found || !pending) return;
		step = found.steps.length - 1;
		now = pending;
		const cost = level.searchCost
			? `Searching ${found.expanded} junctions took ${minutes(found.expanded * level.searchCost)}.`
			: `It expanded ${found.expanded} junctions.`;
		say(`${cost} The route takes ${minutes(found.cost ?? 0)}. Drive to ${goal}.`);
		if (now.end) return late();
		phase = 'drive';
		void tick().then(() => pad?.focus({ preventScroll: true }));
	}

	onDestroy(() => clearTimeout(timer));

	/* Driving */
	function move(way: Direction) {
		const road = roads[way];
		if (phase !== 'drive' || !road) return;
		now = drive(level, now, way);
		progress.play('move');
		const jam = road.cost > 1 ? `Traffic jam, ${minutes(road.cost)}. ` : '';
		if (now.end) return late();
		if (now.at === goal) {
			say(`${jam}You are at ${goal}. Deliver the parcel.`);
			void tick().then(() => main?.focus({ preventScroll: true }));
		} else say(`${jam}You are at ${now.at}. ${left(now)}`);
	}

	function onkeydown(event: KeyboardEvent) {
		const way = phase === 'drive' ? arrowKey(event) : undefined;
		if (!way) return;
		event.preventDefault();
		move(way);
	}

	function handOver() {
		if (!there) return;
		now = deliver(level, now);
		if (now.end) {
			progress.play('win');
			say(`${parcels > 1 ? 'All parcels are' : 'The parcel is'} delivered, with ${left(now)}`);
			phase = 'puzzle';
			return;
		}
		progress.play('right');
		say(`Parcel ${now.delivered} is delivered. ${left(now)} Choose an algorithm for the next one.`);
		phase = 'choose';
	}

	function late() {
		progress.play('lose');
		say(`The clock ran out before the parcel reached ${goal}.`);
		phase = 'late';
		void tick().then(() => main?.focus({ preventScroll: true }));
	}

	/* After the level */
	function answered(right: boolean) {
		allRight &&= right;
		if (puzzle < level.puzzles.length - 1) {
			puzzle += 1;
			return;
		}
		progress.won('city-courier', number, (1 + Number(allRight) + Number(reached)) as StarCount);
		phase = 'result';
	}

	function again() {
		now = start(level);
		found = undefined;
		puzzle = 0;
		allRight = true;
		say(level.brief);
		phase = 'choose';
	}
</script>

<svelte:window {onkeydown} />

<LevelFrame game="city-courier" level={number} view={phase === 'late' ? 'drive' : phase} {message}>
	{#snippet meters()}
		<Meter kind="time" label="Time" value={now.left} max={level.clock} />
		<Meter kind="parcels" label="Delivered" value={now.delivered} max={parcels} />
	{/snippet}
	{#snippet scene()}
		<div class="views" bind:clientWidth={width}>
			<div class={['pair', { both, street: onStreet }]}>
				{#if canStreet}
					<div class="city">
						<CityScene {town} {van} {goal} {marks} onfail={() => (canStreet = false)} />
					</div>
				{/if}
				<div class="map"><CityMap {town} {van} {goal} {marks} signs={level.signs} {label} /></div>
			</div>
		</div>
	{/snippet}

	{#if phase === 'choose'}
		<h2>Choose an algorithm for parcel {now.delivered + 1} of {parcels}</h2>
		<div class="choices">
			{#each level.options as option (option)}
				<button type="button" class="btn" onclick={() => choose(option)}>
					<span>
						<strong>
							{option === 'astar' && level.signs ? 'A* that counts roads' : choiceText[option].name}
						</strong>
						{option === 'astar' && level.signs
							? 'Takes h from the number of roads to the goal.'
							: choiceText[option].how}
					</span>
					<ArrowRight size={18} aria-hidden="true" />
				</button>
			{/each}
		</div>
	{:else if phase === 'search'}
		<ul class="key">
			<li><span class="dot waiting"></span> Waiting on the frontier</li>
			<li><span class="dot searched"></span> Expanded</li>
			<li><span class="dot route"></span> Route</li>
		</ul>
		<button type="button" class="btn" bind:this={main} onclick={arrive}>
			<FastForward size={18} aria-hidden="true" /> Skip to the route
		</button>
	{:else if phase === 'drive'}
		<div class="drive">
			<div class="pad" tabindex="-1" bind:this={pad}><DPad onmove={move} open={ways} /></div>
			<div class="actions">
				{#if canStreet && !both}
					<button type="button" class="btn switch" onclick={() => (street = !street)}>
						{#if street}<MapIcon size={18} aria-hidden="true" /> Map{:else}<Truck
								size={18}
								aria-hidden="true"
							/> Street{/if}
					</button>
				{/if}
				<button
					type="button"
					class={['btn', { primary: there }]}
					aria-disabled={!there}
					bind:this={main}
					onclick={handOver}
				>
					<PackageCheck size={18} aria-hidden="true" /> Deliver
				</button>
			</div>
		</div>
	{:else if phase === 'late'}
		<button type="button" class="btn primary" bind:this={main} onclick={() => (phase = 'result')}>
			See what went wrong <ArrowRight size={18} aria-hidden="true" />
		</button>
	{:else if phase === 'puzzle'}
		{#key puzzle}
			<PuzzleCard
				puzzle={level.puzzles[puzzle]}
				number={puzzle + 1}
				count={level.puzzles.length}
				onnext={answered}
			/>
		{/key}
	{:else}
		<Result
			game="city-courier"
			level={number}
			won={now.end === 'done'}
			puzzles={allRight}
			goal={`Use ${minutes(level.best)} or less`}
			{reached}
			reason={reason(level, now)}
			lesson={level.lesson}
			onretry={again}
		/>
	{/if}
</LevelFrame>

<style>
	h2 {
		margin: 0;
		font-size: var(--text-body);
	}
	.pair {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}
	/* One picture at a time on a phone. The map and the controls fit on the screen together. */
	.city,
	.map > :global(svg) {
		height: 38dvh;
		min-height: 200px;
	}
	.pair:not(.both, .street) > .city {
		display: none;
	}
	/* Behind the street, the map stays there for screen readers */
	.street:not(.both) {
		position: relative;
	}
	.street:not(.both) > .map {
		position: absolute;
		overflow: hidden;
		width: 1px;
		height: 1px;
		clip-path: inset(50%);
	}
	.choices {
		display: grid;
		gap: var(--space-2);
	}
	.choices .btn {
		justify-content: space-between;
		padding-block: var(--space-2);
		font-weight: 400;
		text-align: left;
	}
	.choices strong {
		display: block;
	}
	.choices .btn > :global(svg) {
		flex: none;
	}
	.key {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2) var(--space-4);
		margin: 0;
		padding: 0;
		font-size: var(--text-small);
		list-style: none;
	}
	.key li {
		display: flex;
		gap: var(--space-2);
		align-items: center;
	}
	/* The same signs as on the map */
	.dot {
		width: 16px;
		height: 16px;
		border: 2px solid var(--first-ink);
		border-radius: 50%;
		background: var(--first-tint);
	}
	.dot.waiting {
		border: 2px dashed var(--second-ink);
		background: var(--second-tint);
	}
	.dot.route {
		border-color: var(--first-strong);
		background: var(--first-strong);
	}
	.btn {
		justify-content: center;
	}
	.drive {
		display: flex;
		gap: var(--space-4);
		align-items: center;
		justify-content: space-between;
	}
	.pad:focus {
		outline: none;
	}
	.actions {
		display: grid;
		flex: 1;
		gap: var(--space-2);
		max-width: 200px;
	}
	.actions .btn {
		min-height: 52px;
	}

	.pair.both {
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		gap: var(--space-3);
	}
	.pair.both :is(.city, .map > :global(svg)) {
		height: auto;
		min-height: 0;
	}
</style>
