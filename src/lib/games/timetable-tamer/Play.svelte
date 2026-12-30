<script lang="ts">
	/** One level of Timetable Tamer. In levels 1 to 4 the student fills the timetable, and in level 5 they repair it. */
	import { tick } from 'svelte';
	import { Undo2 } from '@lucide/svelte';
	import { progress, type StarCount } from '#lib/stores/games.svelte';
	import LevelFrame from '../ui/LevelFrame.svelte';
	import Meter from '../ui/Meter.svelte';
	import PuzzleCard from '../ui/PuzzleCard.svelte';
	import Result from '../ui/Result.svelte';
	import type { BeastMood } from '../types';
	import { levels } from './levels';
	import Monster from './Monster.svelte';
	import {
		clashes,
		countClashes,
		domain,
		inConflict,
		places,
		roomOf,
		timeOf,
		waiting,
		type Clash,
		type Lecture,
		type Place,
		type Timetable
	} from './rules';
	import Tile from './Tile.svelte';

	let { number }: { number: number } = $props();
	// The page makes a new copy of this for each level
	// svelte-ignore state_referenced_locally
	const level = levels[number - 1];
	const { board, start } = level;
	const total = board.classes.length;
	const atFirst = start ? countClashes(board, start) : 0;

	let phase = $state<'play' | 'puzzle' | 'result'>('play');
	let table = $state.raw<Timetable>(start ?? {});
	/** The classes in the order in which they were placed */
	let history = $state.raw<string[]>([]);
	let picked = $state<string>();
	let used = $state(0);
	let mood = $state<BeastMood>('grumpy');
	let won = $state(false);
	let puzzle = $state(0);
	let allRight = $state(true);
	let message = $state(level.brief);
	let heading = $state<HTMLElement>();

	const rest = $derived(waiting(board, table));
	const left = $derived(level.moves - used);
	const selected = $derived(
		level.inOrder ? rest[0] : board.classes.find(({ id }) => id === picked)
	);
	const bad = $derived(start ? inConflict(board, table).map(({ id }) => id) : []);
	const clashCount = $derived(countClashes(board, table));
	const crossed = $derived.by(() => {
		if (!level.counts || !selected || phase !== 'play') return [];
		const fits = domain(board, table, selected);
		return places(board).filter((place) => !fits.includes(place));
	});
	const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
	const where = (place: Place) =>
		`${roomOf(place) === 'Lab' ? 'the lab' : roomOf(place)} at ${timeOf(place)}`;

	/** Why a class cannot be in a place */
	function reason(lecture: Lecture, place: Place, clash: Clash) {
		const time = timeOf(place);
		switch (clash.rule) {
			case 'lab':
				return `${lecture.id} needs the lab.`;
			case 'time':
				return `${lecture.teacher} is not free for ${lecture.id} at ${time}.`;
			case 'teacher':
				return `${lecture.teacher} already teaches ${clash.other.id} at ${time}.`;
			case 'batch':
				return `Batch ${lecture.batch} already has ${clash.other.id} at ${time}.`;
			case 'room':
				return `${clash.other.id} is already in ${where(place)}.`;
		}
	}

	/** The clashes of the timetable in words. A pair of classes is in the list once. */
	const list = $derived(
		start
			? board.classes.flatMap((lecture, i) =>
					clashes(board, table, lecture, table[lecture.id])
						.filter((clash) => !('other' in clash) || board.classes.indexOf(clash.other) > i)
						.map((clash) => {
							const time = timeOf(table[lecture.id]);
							if (clash.rule === 'teacher')
								return `${lecture.teacher} has ${lecture.id} and ${clash.other.id} at ${time}.`;
							if (clash.rule === 'batch')
								return `Batch ${lecture.batch} has ${lecture.id} and ${clash.other.id} at ${time}.`;
							return reason(lecture, table[lecture.id], clash);
						})
				)
			: []
	);

	function choose(lecture: Lecture) {
		if (level.inOrder) {
			message = `The classes come in order. ${selected?.id} is next.`;
			return;
		}
		picked = picked === lecture.id ? undefined : lecture.id;
		progress.play('move');
	}

	function pick(place: Place, there?: Lecture) {
		if (phase !== 'play') return;
		if (there) {
			if (start) choose(there);
			else message = `${there.id} is already in ${where(place)}.`;
			return;
		}
		const lecture = selected;
		if (!lecture) {
			message = start ? 'First choose a class to move.' : 'First choose a class.';
			return;
		}
		const [clash] = clashes(board, table, lecture, place);
		if (clash && !start) return refuse(lecture, place, clash);

		table = { ...table, [lecture.id]: place };
		used += 1;
		picked = undefined;
		message = `${lecture.id} is in ${where(place)}.`;
		if (start) moved();
		else {
			history = [...history, lecture.id];
			placed();
		}
	}

	function refuse(lecture: Lecture, place: Place, clash: Clash) {
		mood = 'angry';
		progress.play('wrong');
		message = reason(lecture, place, clash);
		// The place is crossed out, so this is not a try
		if (level.counts) return;
		used += 1;
		if (!domain(board, table, lecture).length)
			message += ` No place fits ${lecture.id} now, so take back a class.`;
		check();
	}

	function placed() {
		if (!rest.length) return end(true);
		const stuck = level.counts && rest.find((other) => !domain(board, table, other).length);
		mood = stuck ? 'worried' : 'grumpy';
		progress.play(stuck ? 'wrong' : 'clean');
		if (stuck) message += ` Now ${stuck.id} has no place left.`;
		check();
	}

	function moved() {
		if (!clashCount) return end(true);
		mood = clashCount >= atFirst ? 'angry' : 'grumpy';
		progress.play(clashCount >= atFirst ? 'wrong' : 'clean');
		message += ` ${count(clashCount, 'clash is', 'clashes are')} left.`;
		check();
	}

	/** The level is lost when the moves are not enough for the classes that wait */
	function check() {
		if (start ? left > 0 : left >= rest.length) return;
		message += start
			? ' You have no moves left.'
			: ` ${count(rest.length, 'class still needs', 'classes still need')} a place, and you have ${left ? `only ${count(left, 'move')}` : 'no moves'} left.`;
		end(false);
	}

	function takeBack() {
		const last = history.at(-1);
		if (!last) return;
		const { [last]: old, ...others } = table;
		table = others;
		history = history.slice(0, -1);
		picked = undefined;
		mood = 'grumpy';
		progress.play('move');
		message = `You took ${last} back from ${where(old)}. Try another place.`;
	}

	function end(win: boolean) {
		won = win;
		mood = win ? 'happy' : 'angry';
		progress.play(win ? 'win' : 'lose');
		if (win) message += ` No clash is left, and the monster is calm.`;
		phase = win ? 'puzzle' : 'result';
	}

	function answered(right: boolean) {
		allRight &&= right;
		if (puzzle < level.puzzles.length - 1) {
			puzzle += 1;
			return;
		}
		progress.won('timetable-tamer', number, (1 + Number(allRight) + Number(reached)) as StarCount);
		phase = 'result';
	}

	function again() {
		table = start ?? {};
		history = [];
		picked = undefined;
		used = 0;
		mood = 'grumpy';
		puzzle = 0;
		allRight = true;
		message = level.brief;
		phase = 'play';
		void tick().then(() => heading?.focus({ preventScroll: true }));
	}

	const reached = $derived(used === level.fewest);
</script>

<LevelFrame game="timetable-tamer" level={number} view={phase} {message}>
	{#snippet meters()}
		<Meter kind="moves" label="Moves" value={left} max={level.moves} text={`${left} left`} />
		{#if start}
			<Meter
				kind="clashes"
				label="Clashes"
				value={clashCount}
				max={atFirst}
				text={`${clashCount}`}
			/>
		{:else}
			<Meter kind="score" label="Placed" value={total - rest.length} max={total} />
		{/if}
	{/snippet}
	{#snippet scene()}
		<Monster
			{board}
			{table}
			{mood}
			student={phase === 'play' ? (mood === 'worried' ? 'think' : 'wave') : won ? 'cheer' : 'shrug'}
			selected={selected?.id}
			clashing={bad}
			{crossed}
			repair={!!start}
			still={phase !== 'play'}
			onpick={pick}
		/>
	{/snippet}

	{#if phase === 'play'}
		<div class="step" role="group" aria-labelledby="step">
			<div class="line">
				<h2 id="step" tabindex="-1" bind:this={heading}>
					{#if selected}
						Choose {start ? 'an empty' : 'a'} place for {selected.id}
					{:else}
						Choose a class {start ? 'to move' : ''}
					{/if}
				</h2>
				{#if !start}
					<button type="button" class="btn" aria-disabled={!history.length} onclick={takeBack}>
						<Undo2 size={18} aria-hidden="true" /> Take back
					</button>
				{/if}
			</div>
			{#if start}
				<ul>
					{#each list as text (text)}<li>{text}</li>{/each}
				</ul>
			{:else}
				<div class="tray">
					{#each rest as lecture (lecture.id)}
						<button
							type="button"
							class={['class', lecture.batch, { on: lecture.id === selected?.id }]}
							aria-pressed={lecture.id === selected?.id}
							aria-disabled={level.inOrder && lecture.id !== selected?.id}
							onclick={() => choose(lecture)}
						>
							<Tile
								{lecture}
								rules
								left={level.counts ? domain(board, table, lecture).length : undefined}
							/>
						</button>
					{/each}
				</div>
			{/if}
		</div>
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
			game="timetable-tamer"
			level={number}
			{won}
			puzzles={allRight}
			goal={`Use only ${level.fewest} moves`}
			{reached}
			reason={won ? level.why : level.lost}
			lesson={level.lesson}
			onretry={again}
		/>
	{/if}
</LevelFrame>

<style>
	h2,
	ul {
		margin: 0;
	}
	h2 {
		font-size: var(--text-body);
		line-height: var(--leading-tight);
	}
	h2:focus:not(:focus-visible) {
		outline: none;
	}
	.step {
		display: grid;
		gap: var(--space-3);
	}
	.line {
		display: flex;
		gap: var(--space-2);
		align-items: center;
		justify-content: space-between;
	}
	.line .btn {
		flex: none;
		min-height: 44px;
	}
	ul {
		display: grid;
		gap: var(--space-1);
		padding-left: var(--space-5);
	}
	.tray {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 6px;
	}
	.class {
		display: block;
		min-height: 46px;
		padding: var(--space-1) 6px;
		border: 2px solid var(--line-control);
		border-radius: var(--radius);
		color: var(--ink);
		font: inherit;
		font-size: var(--text-small);
		line-height: 1.3;
		text-align: left;
		cursor: pointer;
	}
	.class.A {
		background: var(--first-tint);
	}
	.class.B {
		background: var(--second-tint);
	}
	.class.C {
		background: var(--correct-tint);
	}
	.class:hover {
		border-color: var(--edge);
	}
	.class.on {
		border-color: var(--ink);
		box-shadow: 0 0 0 1px var(--ink);
	}
	.class[aria-disabled='true'] {
		cursor: default;
	}
</style>
