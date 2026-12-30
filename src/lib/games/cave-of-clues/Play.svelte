<script lang="ts">
	/** One cave. The student walks in the dark, and proves what a room has before they go in. */
	import { ShieldCheck, TriangleAlert, Utensils } from '@lucide/svelte';
	import { progress, type StarCount } from '#lib/stores/games.svelte';
	import type { Direction } from '../types';
	import { arrowKey } from '../ui/arrowKey';
	import DPad from '../ui/DPad.svelte';
	import LevelFrame from '../ui/LevelFrame.svelte';
	import Meter from '../ui/Meter.svelte';
	import PuzzleCard from '../ui/PuzzleCard.svelte';
	import Result from '../ui/Result.svelte';
	import { levels } from './levels';
	import CaveMap from './Map.svelte';
	import {
		against,
		because,
		breeze,
		clue,
		edge,
		enter,
		fits,
		found,
		next,
		prove,
		smell,
		ways,
		WRONG_CLAIM,
		type Guess,
		type Verdict
	} from './rules';

	/** More maps than this are too many to look at */
	const FEW = 8;

	let { number }: { number: number } = $props();
	// The page makes a new copy of this for each level
	// svelte-ignore state_referenced_locally
	const level = levels[number - 1];
	const { cave } = level;

	let phase = $state<'walk' | 'puzzle' | 'result'>('walk');
	let trip = $state.raw(enter(cave));
	let marks = $state.raw<Record<number, Verdict>>({});
	let light = $state(level.light);
	let chosen = $state<number>();
	let example = $state.raw<Guess>();
	/** The student went into a room, or threw the samosa, without a proof */
	let guessed = $state(false);
	let won = $state(false);
	let puzzle = $state(0);
	let allRight = $state(true);
	let message = $state(level.brief);

	const all = $derived(fits(cave, trip));
	const notes = $derived(found(cave, trip));
	const boards = $derived(cave.pits.filter((room) => marks[room] === 'pit').length);
	const choices = $derived(
		phase === 'walk'
			? edge(cave, trip).filter(
					(room) => room !== cave.gem && !marks[room] && !(trip.fed && room === cave.monster)
				)
			: []
	);
	const open = $derived(ways.filter((way) => next(cave, trip.at, way)));
	const pose = $derived(phase === 'walk' ? 'stand' : won ? 'cheer' : 'caught');

	const label = $derived(
		[
			`You are in room ${trip.at} of ${cave.cols * cave.rows}. The cave has ${cave.cols} rooms in a row. The gem is in room ${cave.gem}.`,
			...trip.seen.map((room) => {
				const signs = [breeze(cave, room) && 'a breeze', smell(cave, room) && 'a smell'];
				return `Room ${room} has ${signs.filter(Boolean).join(' and ') || 'no clue of danger'}.`;
			}),
			...Object.entries(marks).map(
				([room, verdict]) => `Room ${room} ${verdict === 'safe' ? 'is safe' : `has a ${verdict}`}.`
			)
		].join(' ')
	);

	/** What the student feels in this room, in words and in symbols */
	function feel(room: number) {
		const wind = breeze(cave, room);
		const words = [wind ? 'a breeze' : 'no breeze'];
		const symbols = [clue(cave, trip, room, 'P')];
		if (cave.monster && !trip.fed) {
			const stink = smell(cave, room);
			words.push(stink ? 'a smell' : 'no smell');
			symbols.push(clue(cave, trip, room, 'M'));
		}
		const both = symbols.filter(Boolean);
		const facts = both.length ? `, so ${both.join(' and ')}` : '';
		const note = cave.notes?.[room];
		return `Room ${room} has ${words.join(' and ')}${facts}.${note ? ` The note on the wall says ${note}.` : ''}`;
	}

	function move(way: Direction) {
		const room = next(cave, trip.at, way);
		if (phase !== 'walk' || !room) return;
		example = undefined;
		chosen = undefined;
		light -= 1;
		if (!trip.seen.includes(room)) {
			const verdict = prove(cave, trip, room, all);
			if (cave.pits.includes(room)) {
				trip = { ...trip, at: room };
				return end(
					false,
					verdict === 'pit'
						? `You fell into the pit in room ${room}. The clues already proved that it was there.`
						: `You fell into a pit. Nothing proved that room ${room} was safe.`
				);
			}
			if (cave.monster === room && !trip.fed) {
				trip = { ...trip, at: room };
				return end(false, `The monster was in room ${room}, and it is still hungry.`);
			}
			if (verdict !== 'safe') guessed = true;
			trip = { ...trip, at: room, seen: [...trip.seen, room] };
			message = `${verdict === 'safe' ? '' : 'Lucky! That was a guess. '}${feel(room)}`;
		} else {
			trip = { ...trip, at: room };
			message = feel(room);
		}
		progress.play('move');
		after();
	}

	/** The student says what a dark room has. The clues must prove it. */
	function claim(verdict: Verdict) {
		if (!chosen) return;
		const room = chosen;
		const truth = prove(cave, trip, room, all);
		chosen = undefined;
		example = undefined;
		if (verdict === 'monster') return throwTo(room, truth);
		if (truth === verdict) {
			const reason = because(cave, trip, room, verdict);
			marks = { ...marks, [room]: verdict };
			progress.play(verdict === 'pit' ? 'stamp' : 'right');
			message = `Proved: ${verdict === 'pit' ? '' : '¬'}P${room}. ${reason}`;
			return after();
		}
		guessed = true;
		light = Math.max(0, light - WRONG_CLAIM);
		progress.play('wrong');
		if (truth === 'unknown') {
			example = against(all, room, verdict);
			message = `You cannot prove that yet. The dashed lines show a cave that also fits your clues. You lose ${WRONG_CLAIM} minutes.`;
		} else
			message = `The clues prove the opposite. ${because(cave, trip, room, truth)} You lose ${WRONG_CLAIM} minutes.`;
		after();
	}

	function throwTo(room: number, truth: Verdict) {
		if (cave.monster !== room)
			return end(
				false,
				`The samosa lands in room ${room}, but the monster is not there. It wakes up, and it is still hungry.`
			);
		if (truth !== 'monster') guessed = true;
		const reason =
			truth === 'monster' ? because(cave, trip, room, truth) : 'But that was a lucky guess.';
		trip = { ...trip, fed: true };
		progress.play('clean');
		message = `The monster in room ${room} is happy, and lets you pass. ${reason}`;
	}

	function after() {
		if (trip.seen.includes(cave.gem) && (!level.boards || boards === cave.pits.length)) {
			won = true;
			progress.play('win');
			message = level.boards
				? 'You have the gem, and every pit has a warning board.'
				: `You have the gem, with ${light} ${light === 1 ? 'minute' : 'minutes'} of light left.`;
			phase = 'puzzle';
		} else if (light <= 0) end(false, `${message} Your lamp goes out.`);
		else if (trip.at === cave.gem)
			message = `You have the gem. Now put a board at every pit. ${message}`;
	}

	function end(win: boolean, words: string) {
		won = win;
		message = words;
		progress.play('lose');
		phase = 'result';
	}

	function onkeydown(event: KeyboardEvent) {
		const way = phase === 'walk' ? arrowKey(event) : undefined;
		if (!way) return;
		event.preventDefault();
		move(way);
	}

	function answered(right: boolean) {
		allRight &&= right;
		if (puzzle < level.puzzles.length - 1) {
			puzzle += 1;
			return;
		}
		progress.won('cave-of-clues', number, (1 + Number(allRight) + Number(!guessed)) as StarCount);
		phase = 'result';
	}

	function again() {
		trip = enter(cave);
		marks = {};
		light = level.light;
		chosen = undefined;
		example = undefined;
		guessed = false;
		won = false;
		puzzle = 0;
		allRight = true;
		message = level.brief;
		phase = 'walk';
	}

	const pits = ({ pits }: Guess) => pits.map((room) => `P${room}`).join(', ');
</script>

<svelte:window {onkeydown} />

<LevelFrame game="cave-of-clues" level={number} view={phase} {message}>
	{#snippet meters()}
		<Meter kind="light" label="Light" value={light} max={level.light} text={`${light} min`} />
		{#if level.boards}
			<Meter kind="boards" label="Boards" value={boards} max={cave.pits.length} />
		{:else}
			<Meter
				kind="rooms"
				label="Rooms seen"
				value={trip.seen.length}
				max={cave.cols * cave.rows}
				text={`${trip.seen.length}`}
			/>
		{/if}
	{/snippet}
	{#snippet scene()}
		<CaveMap
			{cave}
			{trip}
			{marks}
			{example}
			open={phase !== 'walk'}
			{pose}
			{choices}
			{chosen}
			{label}
			onchoose={(room: number) => (chosen = room === chosen ? undefined : room)}
		/>
	{/snippet}

	{#if phase === 'walk'}
		<div class="hands">
			<DPad onmove={move} {open} />
			<div class="claim" role="group" aria-labelledby="claim">
				<h2 id="claim">{chosen ? `Room ${chosen}: what can you prove?` : 'Prove it first'}</h2>
				{#if chosen}
					<button type="button" class="btn" onclick={() => claim('safe')}>
						<ShieldCheck size={18} aria-hidden="true" /> Safe
					</button>
					<button type="button" class="btn" onclick={() => claim('pit')}>
						<TriangleAlert size={18} aria-hidden="true" /> Pit
					</button>
					{#if cave.monster && !trip.fed}
						<button type="button" class="btn" onclick={() => claim('monster')}>
							<Utensils size={18} aria-hidden="true" /> Samosa
						</button>
					{/if}
				{:else}
					<p>
						Tap a dark room on the map, and say if it is safe or has a pit{cave.monster && !trip.fed
							? '. Or throw the samosa into it'
							: ''}.
					</p>
				{/if}
			</div>
		</div>
		{#if notes.length}
			<dl>
				{#each notes as { room, note } (room)}
					<div>
						<dt>Note in room {room}</dt>
						<dd>{note}</dd>
					</div>
				{/each}
			</dl>
		{/if}
		{#if level.caves}
			<div class="caves">
				<h2>
					{all.length}
					{all.length === 1 ? 'cave fits' : 'caves fit'} your clues{all.length > FEW
						? '. You will see them when only a few are left.'
						: ''}
				</h2>
				{#if all.length <= FEW}
					<ul>
						{#each all as guess (pits(guess))}
							<li>
								<svg
									viewBox={`-1 -1 ${cave.cols * 20 + 2} ${cave.rows * 20 + 2}`}
									aria-hidden="true"
									focusable="false"
								>
									{#each { length: cave.cols * cave.rows }, i (i)}
										{@const x = (i % cave.cols) * 20}
										{@const y = Math.floor(i / cave.cols) * 20}
										<rect
											class={{ lit: trip.seen.includes(i + 1), chosen: i + 1 === chosen }}
											{x}
											{y}
											width="18"
											height="18"
											rx="2"
										/>
										{#if guess.pits.includes(i + 1)}
											<circle cx={x + 9} cy={y + 9} r="6" />
										{/if}
									{/each}
								</svg>
								<span>{pits(guess)}</span>
							</li>
						{/each}
					</ul>
				{/if}
			</div>
		{/if}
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
			game="cave-of-clues"
			level={number}
			{won}
			puzzles={allRight}
			goal="Never guess"
			reached={!guessed}
			reason={won ? level.why : level.lost}
			lesson={level.lesson}
			onretry={again}
		/>
	{/if}
</LevelFrame>

<style>
	h2,
	p,
	dl,
	dd,
	ul {
		margin: 0;
	}
	h2 {
		font-size: var(--text-body);
		line-height: var(--leading-tight);
	}
	.hands {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		gap: var(--space-3);
		align-items: center;
	}
	.claim {
		display: grid;
		gap: var(--space-2);
		align-content: center;
		min-height: 160px;
	}
	.claim p {
		color: var(--ink-muted);
		font-size: var(--text-small);
	}
	.claim .btn {
		justify-content: flex-start;
		min-height: 40px;
		padding-block: var(--space-1);
	}
	dl {
		display: grid;
		gap: var(--space-1);
	}
	dl div {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--space-3);
		justify-content: space-between;
		padding: var(--space-1) var(--space-3);
		border-radius: var(--radius);
		background: var(--surface-muted);
	}
	dd {
		font-weight: 700;
	}
	.caves {
		display: grid;
		gap: var(--space-2);
	}
	ul {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: var(--space-2);
		padding: 0;
		list-style: none;
	}
	li {
		font-size: var(--text-small);
		line-height: var(--leading-tight);
		text-align: center;
	}
	li svg {
		display: block;
		width: 100%;
		height: auto;
	}
	li rect {
		fill: var(--art-outline);
	}
	li .lit {
		fill: var(--second-tint);
	}
	li .chosen {
		stroke: var(--second-ink);
		stroke-width: 3;
	}
	li circle {
		fill: var(--art-lamp);
	}
</style>
