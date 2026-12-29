<script lang="ts">
	/** One level of Stick Detective. In levels 1 to 3 the student guesses, and in level 4 they buy clues and decide. */
	import { tick } from 'svelte';
	import { ArrowRight, Check, Gavel, Hand, Search } from '@lucide/svelte';
	import { progress, type StarCount } from '#lib/stores/games.svelte';
	import Slider from '#lib/viz/core/Slider.svelte';
	import Crowd from '../art/Crowd.svelte';
	import Samosa from '../art/Samosa.svelte';
	import StickFigure from '../art/StickFigure.svelte';
	import type { Clue, Pose } from '../types';
	import LevelFrame from '../ui/LevelFrame.svelte';
	import Meter from '../ui/Meter.svelte';
	import PuzzleCard from '../ui/PuzzleCard.svelte';
	import Result from '../ui/Result.svelte';
	import { clueText, levels } from './levels';
	import {
		buyClue,
		chance,
		decide,
		GAIN,
		COST,
		isSharp,
		judgeGuess,
		matching,
		percent,
		shouldAccuse,
		startTrial,
		tonesOf,
		trialEnd,
		TRUST
	} from './rules';

	let { number }: { number: number } = $props();
	// The page makes a new copy of this for each level
	// svelte-ignore state_referenced_locally
	const level = levels[number - 1];
	const questions = 'questions' in level ? level.questions : [];
	const trial = 'trial' in level ? level.trial : undefined;
	const total = trial ? trial.suspects.length : questions.length;

	/** "open" waits for a guess or a decision, and "shown" has the answer */
	let phase = $state<'open' | 'shown' | 'puzzle' | 'result'>('open');
	/** Which question or suspect is here */
	let turn = $state(0);
	let trust = $state(TRUST);
	let guess = $state(50);
	let tries = $state(0);
	let court = $state.raw(trial && startTrial(trial));
	/** Nothing yet that costs the third star */
	let perfect = $state(true);
	let won = $state(false);
	let puzzle = $state(0);
	let allRight = $state(true);
	const opening = (turn: number) =>
		`Case ${turn + 1} of ${total}. Read it, and then move the slider to your guess.`;
	let message = $state('brief' in level ? level.brief : opening(0));
	let accused = $state<boolean>();
	let main = $state<HTMLButtonElement>();

	const suspect = $derived(trial?.suspects[turn]);
	const one = $derived(suspect ?? questions[turn].one);
	/** How many clues the crowd shows */
	let seen = $state(0);
	const count = $derived(matching(one, seen));
	const tones = $derived(tonesOf(one, seen));
	const left = $derived(court?.trust ?? trust);

	/** The clues that are on the student in front */
	const clues = $derived.by((): Clue[] => {
		const known = suspect ? seen : questions[turn].clues;
		return one.findings
			.slice(0, known)
			.filter(({ found }) => found)
			.map(({ clue }) => clue);
	});
	const pose = $derived.by((): Pose => {
		if (phase === 'open' || !suspect) return phase === 'open' ? 'stand' : 'shrug';
		return accused ? (suspect.took ? 'caught' : 'shrug') : 'wave';
	});
	const other = $derived(level.word === 'ill' ? 'healthy' : 'innocent');
	const label = $derived(
		seen
			? `Of ${one.size} people, ${count.guilty} ${level.word} and ${count.others} ${other} ones match.`
			: `A crowd of ${one.size} people.`
	);
	const sum = $derived(
		`${count.guilty} ÷ ${count.guilty + count.others} = ${percent(chance(count))}%`
	);

	const focus = () => void tick().then(() => main?.focus({ preventScroll: true }));

	/* Levels 1 to 3 */
	function check() {
		const { clues: known, hint } = questions[turn];
		const verdict = judgeGuess(one, known, guess);
		if (!isSharp(one, known, guess)) perfect = false;
		tries += 1;
		if (verdict !== 'right') {
			trust -= 1;
			progress.play('wrong');
			if (!trust) return end(false);
			message = `${guess}% is too ${verdict}. ${hint}`;
			return;
		}
		progress.play('right');
		seen = known;
		message = `${tries > 1 ? 'Yes, now you are close.' : 'Well done.'} ${count.guilty + count.others} people match, and ${count.guilty} of them are ${level.word}. ${sum}.`;
		phase = 'shown';
		focus();
	}

	/* Level 4 */
	function look() {
		if (!trial || !court || !suspect) return;
		const next = buyClue(trial, court);
		if (next === court) return;
		const { clue, found } = suspect.findings[court.clues];
		court = next;
		seen = next.clues;
		progress.play('move');
		message = `${suspect.name} ${clueText[clue][found ? 'has' : 'not']}. ${count.guilty} guilty and ${count.others} innocent students match now.`;
	}

	function judge(accuse: boolean) {
		if (!trial || !court || !suspect) return;
		const right = accuse === shouldAccuse(suspect, court.clues);
		if (!right) perfect = false;
		const rule = `${sum}, so the rule says ${shouldAccuse(suspect, court.clues) ? 'accuse' : 'let go'}.`;
		const truth = `${suspect.name} was ${suspect.took ? 'guilty' : 'innocent'}`;
		const points = accuse ? (suspect.took ? `: ${GAIN} points more` : `: ${COST} points less`) : '';
		accused = accuse;
		court = decide(trial, court, accuse);
		progress.play(right ? 'right' : 'wrong');
		message = `${rule} ${right ? '' : 'You lose 1 trust. '}${truth}${points}.`;
		phase = 'shown';
		focus();
	}

	/* Both */
	function next() {
		const result = trial && court ? trialEnd(trial, court) : undefined;
		if (result) return end(result === 'won');
		if (!trial && turn === total - 1) return end(true);
		turn += 1;
		tries = 0;
		guess = 50;
		accused = undefined;
		// A second clue starts from the crowd of the first one
		seen = trial ? 0 : questions[turn].clues - 1;
		message = trial
			? `The next suspect is ${trial.suspects[turn].name}. In cases like this, ${trial.suspects[turn].guilty} of 100 students are guilty.`
			: opening(turn);
		phase = 'open';
	}

	function end(win: boolean) {
		won = win;
		progress.play(win ? 'win' : 'lose');
		message = win
			? 'All cases are closed.'
			: left
				? `You have ${court?.points} points, and you need ${trial?.target}.`
				: 'You have no trust left.';
		phase = win ? 'puzzle' : 'result';
	}

	const reached = $derived(perfect && (!court || court.coins > 0));

	function answered(right: boolean) {
		allRight &&= right;
		if (puzzle < level.puzzles.length - 1) {
			puzzle += 1;
			return;
		}
		progress.won('stick-detective', number, (1 + Number(allRight) + Number(reached)) as StarCount);
		phase = 'result';
	}

	function again() {
		turn = 0;
		trust = TRUST;
		tries = 0;
		guess = 50;
		seen = 0;
		court = trial && startTrial(trial);
		perfect = true;
		accused = undefined;
		puzzle = 0;
		allRight = true;
		message = 'brief' in level ? level.brief : opening(0);
		phase = 'open';
	}

	const reason = $derived(
		won
			? level.why
			: trial && !left
				? 'You lost your trust, because three decisions did not follow the 75% rule. Divide the guilty students by everyone who matches. Accuse only if you get 75% or more.'
				: level.lost
	);
	const finding = $derived(suspect?.findings[court?.clues ?? 0]);
</script>

<LevelFrame
	game="stick-detective"
	level={number}
	view={phase === 'puzzle' || phase === 'result' ? phase : 'play'}
	{message}
>
	{#snippet meters()}
		<Meter kind="trust" label="Trust" value={left} max={TRUST} />
		{#if trial && court}
			<Meter kind="coins" label="Coins" value={court.coins} max={trial.coins} />
		{:else}
			<Meter
				kind="score"
				label="Solved"
				value={phase === 'open' ? turn : won ? total : turn + Number(phase === 'shown')}
				max={total}
			/>
		{/if}
	{/snippet}
	{#snippet scene()}
		<div class="scene">
			<svg class="stage" viewBox="0 0 400 128" aria-hidden="true">
				<path class="floor" d="M0 116H400" />
				<g transform="translate(70,118)"><StickFigure detective pose="step" /></g>
				{#if level.word === 'guilty'}
					<path class="table" d="M150 84H250M166 84V116M234 84V116" />
					<g transform="translate(200,74) scale(0.62)"><Samosa count={0} /></g>
				{/if}
				<g transform="translate(330,118)"><StickFigure {pose} {clues} /></g>
			</svg>
			<Crowd {tones} columns={one.size > 200 ? 62 : 20} {label} />
			{#if seen}<ul class="key" aria-hidden="true">
					<li><span class="dot guilty"></span> Matches, {level.word}</li>
					<li><span class="dot match"></span> Matches, {other}</li>
				</ul>{/if}
		</div>
	{/snippet}

	{#if phase === 'open' && trial && court && suspect}
		<h2>Suspect {turn + 1} of {total}: {suspect.name}</h2>
		<p class="case">
			{#if seen}{count.guilty} guilty and {count.others} innocent students match.{:else}In cases
				like this, {suspect.guilty} of 100 students are guilty.{/if}
			You have <strong>{court.points}</strong> of {trial.target} points.
		</p>
		<div class="actions">
			<button
				type="button"
				class="btn look"
				aria-disabled={!finding || !court.coins}
				onclick={look}
			>
				<Search size={18} aria-hidden="true" />
				{finding ? `${clueText[finding.clue].look}: 1 coin` : 'No more clues'}
			</button>
			<button type="button" class="btn" onclick={() => judge(false)}>
				<Hand size={18} aria-hidden="true" /> Let go
			</button>
			<button type="button" class="btn primary" onclick={() => judge(true)}>
				<Gavel size={18} aria-hidden="true" /> Accuse
			</button>
		</div>
	{:else if phase === 'open'}
		<div class="guess">
			<p class="case">{questions[turn].text}</p>
			<Slider label="Your guess" bind:value={guess} min={0} max={100} format={(v) => `${v}%`} />
			<button type="button" class="btn primary" onclick={check}>
				<Check size={18} aria-hidden="true" /> Check my guess
			</button>
		</div>
	{:else if phase === 'shown'}
		<button type="button" class="btn primary" bind:this={main} onclick={next}>
			{turn < total - 1 && left ? (trial ? 'Next suspect' : 'Next question') : 'Close the case'}
			<ArrowRight size={18} aria-hidden="true" />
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
			game="stick-detective"
			level={number}
			{won}
			puzzles={allRight}
			goal={trial
				? 'Follow the 75% rule every time, and keep a coin'
				: 'Make every first guess within 5 points'}
			{reached}
			{reason}
			lesson={level.lesson}
			onretry={again}
		/>
	{/if}
</LevelFrame>

<style>
	h2,
	p {
		margin: 0;
	}
	h2 {
		font-size: var(--text-body);
	}
	.case {
		line-height: var(--leading-tight);
	}
	.scene {
		display: grid;
		gap: var(--space-2);
	}
	.stage {
		display: block;
		width: 100%;
		height: clamp(72px, 14dvh, 150px);
		border-radius: var(--radius);
		background: var(--surface-muted);
	}
	.floor,
	.table {
		fill: none;
		stroke: var(--edge);
		stroke-width: 3;
	}
	.table {
		stroke: var(--art-wood);
		stroke-width: 6;
	}
	.key {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-1) var(--space-4);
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
	.dot {
		width: 14px;
		height: 14px;
		border: 2px solid var(--second-ink);
		border-radius: 50%;
		background: var(--second-tint);
	}
	.dot.guilty {
		border-color: var(--first-ink);
		background: var(--first-strong);
	}
	.guess {
		display: grid;
		gap: var(--space-3);
	}
	.btn {
		justify-content: center;
	}
	.actions {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--space-2);
	}
	@media (max-width: 899px) {
		.stage {
			height: 72px;
		}
		.case {
			font-size: var(--text-small);
		}
	}
	.look {
		grid-column: 1 / -1;
	}
	.actions .btn {
		min-height: 48px;
	}
</style>
