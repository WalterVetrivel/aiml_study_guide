<script lang="ts">
	/** One level of Dust Duty: drive (level 1 only), choose the cards, watch, puzzles, result */
	import { onDestroy } from 'svelte';
	import {
		ArrowRight,
		Flag,
		FastForward,
		Pause,
		Play,
		Sparkles,
		StepForward
	} from '@lucide/svelte';
	import { progress, type StarCount } from '#lib/stores/games.svelte';
	import { settings } from '#lib/stores/settings.svelte';
	import { arrowKey } from '../ui/arrowKey';
	import DPad from '../ui/DPad.svelte';
	import LevelFrame from '../ui/LevelFrame.svelte';
	import Meter from '../ui/Meter.svelte';
	import PuzzleCard from '../ui/PuzzleCard.svelte';
	import Result from '../ui/Result.svelte';
	import type { Direction, RobotMood } from '../types';
	import Board from './Board.svelte';
	import { toCards } from './cards';
	import { levels, outcome, reason, says } from './levels';
	import Program from './Program.svelte';
	import { act, doors, run, start, type Move, type State } from './rules';

	let { number }: { number: number } = $props();
	// The page makes a new copy of this for each level
	// svelte-ignore state_referenced_locally
	const level = levels[number - 1];
	const { house } = level;

	let phase = $state<'drive' | 'program' | 'run' | 'puzzle' | 'result'>(
		level.drive ? 'drive' : 'program'
	);
	let states = $state.raw<State[]>([start(house)]);
	let turn = $state(0);
	let playing = $state(false);
	let chosen = $state<string[]>([]);
	let byHand = $state<number>();
	let puzzle = $state(0);
	let allRight = $state(true);
	let timer: ReturnType<typeof setTimeout> | undefined;
	let end = $state<HTMLElement>();

	const now = $derived(states[turn]);
	const before = $derived(states[turn - 1]);
	const ended = $derived(!!now.end);
	const result = $derived(outcome(level, now));
	const reached = $derived(now.score >= level.star);

	const mood = $derived.by((): RobotMood => {
		if (phase === 'drive' || phase === 'run') {
			if (now.end === 'stuck') return 'thinking';
			if (now.end === 'empty') return 'flat';
			if (now.move === 'clean') return 'cleaning';
			return now.end ? 'happy' : 'ready';
		}
		if (phase === 'program') return 'ready';
		return result === 'won' ? 'happy' : now.end === 'stuck' ? 'thinking' : 'flat';
	});

	const message = $derived.by(() => {
		if (phase === 'program') return level.brief;
		if (phase === 'drive' && !before)
			return 'First, drive the robot yourself. Clean both rooms with as few moves as you can.';
		if (now.end === 'empty') return `${says(house, now, before)} The battery is empty.`;
		return says(house, now, before);
	});

	const sound = (state: State, from: State) =>
		progress.play(state.move === 'clean' && from.dirt[from.at] ? 'clean' : 'move');

	/* Driving */
	const ways = $derived(Object.keys(doors(house, now.at)) as Direction[]);

	function drive(move: Move) {
		if (phase !== 'drive' || ended) return;
		if (move !== 'clean' && move !== 'stop' && !ways.includes(move)) return;
		const next = act(house, now, move);
		sound(next, now);
		states = [...states, next];
		turn += 1;
	}

	function onkeydown(event: KeyboardEvent) {
		const way = phase === 'drive' ? arrowKey(event) : undefined;
		if (!way) return;
		event.preventDefault();
		drive(way);
	}

	/* Programming and watching */
	function edit() {
		if (phase === 'drive') byHand = now.score;
		clearTimeout(timer);
		playing = false;
		states = [start(house)];
		turn = 0;
		phase = 'program';
	}

	function watch() {
		states = run(house, toCards(chosen));
		turn = 0;
		puzzle = 0;
		allRight = true;
		phase = 'run';
		if (settings.reduceMotion) skip();
		else play();
	}

	function forward() {
		if (ended) return;
		turn += 1;
		sound(now, before);
		if (ended) finish();
	}

	function tick() {
		forward();
		if (playing) timer = setTimeout(tick, 700);
	}

	function play() {
		playing = true;
		timer = setTimeout(tick, 500);
	}

	function pause() {
		clearTimeout(timer);
		playing = false;
	}

	function skip() {
		turn = states.length - 1;
		finish();
	}

	function finish() {
		pause();
		progress.play(result === 'won' ? 'win' : 'lose');
	}

	onDestroy(() => clearTimeout(timer));

	/* After the run */
	function after() {
		phase = result === 'won' ? 'puzzle' : 'result';
	}

	function answered(right: boolean) {
		allRight &&= right;
		if (puzzle < level.puzzles.length - 1) {
			puzzle += 1;
			return;
		}
		progress.won('dust-duty', number, (1 + Number(allRight) + Number(reached)) as StarCount);
		phase = 'result';
	}

	$effect(() => {
		if (phase === 'run' && ended) end?.focus({ preventScroll: true });
	});
</script>

<svelte:window {onkeydown} />

<LevelFrame game="dust-duty" level={number} view={phase} {message}>
	{#snippet meters()}
		<Meter kind="battery" label="Battery" value={now.battery} max={house.battery} />
		<Meter
			kind="score"
			label="Score"
			value={now.score}
			max={level.target}
			text={phase === 'drive' || now.score >= level.target
				? `${now.score}`
				: `${now.score} of ${level.target}`}
		/>
	{/snippet}
	{#snippet scene()}
		<Board {house} state={now} {mood} />
	{/snippet}

	{#if phase === 'drive'}
		<p class="rule">Cleaning a dirty room gives 10 points. Every other move costs 1 point.</p>
		<div class="drive">
			<DPad onmove={drive} open={ended ? [] : ways} />
			<div class="actions">
				<button type="button" class="btn" aria-disabled={ended} onclick={() => drive('clean')}>
					<Sparkles size={18} aria-hidden="true" /> Clean
				</button>
				<button type="button" class="btn primary" onclick={edit}>
					<Flag size={18} aria-hidden="true" /> Finish
				</button>
			</div>
		</div>
	{:else if phase === 'program'}
		{#if byHand !== undefined}
			<p class="rule">
				You scored {byHand} by hand. Now the robot must do it alone, with your cards.
			</p>
		{/if}
		<Program cards={level.cards} bind:chosen />
		<div class="run">
			<button type="button" class="btn primary" disabled={!chosen.length} onclick={watch}>
				<Play size={18} aria-hidden="true" /> Run the robot
			</button>
		</div>
	{:else if phase === 'run'}
		{#if ended}
			<button type="button" class="btn primary" bind:this={end} onclick={after}>
				{result === 'won' ? 'You won. Go to the puzzle' : 'See what went wrong'}
				<ArrowRight size={18} aria-hidden="true" />
			</button>
		{:else}
			<div class="player">
				<button type="button" class="btn primary" onclick={playing ? pause : play}>
					{#if playing}<Pause size={18} aria-hidden="true" /> Pause{:else}<Play
							size={18}
							aria-hidden="true"
						/> Play{/if}
				</button>
				<button type="button" class="btn" disabled={playing} onclick={forward}>
					<StepForward size={18} aria-hidden="true" /> Step
				</button>
				<button type="button" class="btn" onclick={skip}>
					<FastForward size={18} aria-hidden="true" /> End
				</button>
			</div>
		{/if}
		<Program cards={level.cards} {chosen} running active={now.card} />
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
			game="dust-duty"
			level={number}
			won={result === 'won'}
			puzzles={allRight}
			goal={`Score ${level.star} points`}
			{reached}
			reason={reason(level, now)}
			lesson={level.lesson}
			retry="Change the cards"
			onretry={edit}
		/>
	{/if}
</LevelFrame>

<style>
	.rule {
		margin: 0;
	}
	.drive {
		display: flex;
		gap: var(--space-4);
		align-items: center;
		justify-content: space-between;
	}
	.actions {
		display: grid;
		flex: 1;
		gap: var(--space-2);
		max-width: 200px;
	}
	.actions .btn,
	.run .btn,
	.player .btn,
	.btn.primary {
		justify-content: center;
	}
	.actions .btn {
		min-height: 52px;
	}
	/* Always in reach, also when the list of cards is long */
	.run {
		position: sticky;
		bottom: 0;
		display: grid;
		padding: var(--space-2) 0;
		background: var(--surface);
	}
	.player {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: var(--space-2);
	}
	.player .btn {
		padding-inline: var(--space-2);
	}
</style>
