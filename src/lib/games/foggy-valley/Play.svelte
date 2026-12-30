<script lang="ts">
	/** One valley. The student chooses a learning rate, and takes one step of gradient descent after another. */
	import { Footprints } from '@lucide/svelte';
	import { progress, type StarCount } from '#lib/stores/games.svelte';
	import LevelFrame from '../ui/LevelFrame.svelte';
	import Meter from '../ui/Meter.svelte';
	import PuzzleCard from '../ui/PuzzleCard.svelte';
	import Result from '../ui/Result.svelte';
	import { levels } from './levels';
	import Map from './Map.svelte';
	import { ask, atCamp, between, length, outside, step, turn, type Spot } from './rules';
	import Scene from './Scene.svelte';

	let { number }: { number: number } = $props();
	// The page makes a new copy of this for each level
	// svelte-ignore state_referenced_locally
	const level = levels[number - 1];
	const { valley, guides } = level;
	const unit = guides ? 'minute' : 'step';

	let phase = $state<'walk' | 'puzzle' | 'result'>('walk');
	let path = $state.raw<Spot[]>([level.start]);
	let rate = $state(level.rates[0]);
	let size = $state(guides?.sizes[0] ?? 1);
	/** Guides asked so far, so that they take turns */
	let asked = $state(0);
	let used = $state(0);
	let won = $state(false);
	let puzzle = $state(0);
	let allRight = $state(true);
	let message = $state(level.brief);
	let canShow = $state(true);

	const at = $derived(path[path.length - 1]);
	const up = $derived(valley.height(at));
	const left = $derived(level.budget - used);
	const price = $derived(guides ? size : 1);
	const slope = $derived(valley.gradient(at));
	const next = $derived(guides ? undefined : step(at, slope, rate));

	const round = (value: number) => {
		const text = value.toFixed(Math.abs(value) < 10 ? 1 : 0);
		return (Number(text) === 0 ? '0' : text).replace('-', '−');
	};
	const pair = ({ x, y }: Spot) => `(${round(x)}, ${round(y)})`;
	const many = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

	const label = $derived(
		`Map of the valley. The hiker is at ${pair(at)}, ${round(up)} m above the camp.${
			phase === 'walk' ? ' Fog hides the camp.' : ` The camp is at ${pair(valley.camp)}.`
		}`
	);

	function go() {
		if (phase !== 'walk' || price > left) return;
		const who = guides ? turn(guides.order, asked, size) : [];
		const heard = ask(valley, at, guides?.errors ?? [], who);
		const before = up;
		const to = step(at, heard, rate);
		const long = between(at, to);
		path = [...path, to];
		used += price;
		asked += size;
		progress.play('move');
		const said = guides
			? `${who.length === 1 ? `Guide ${who[0] + 1}` : `Mean of ${who.length} guides`}: the slope is ${pair(heard)}. `
			: '';
		if (outside(to))
			return end(
				`${said}You jump ${round(long)} m, and land outside the map. The step was too long.`
			);
		if (atCamp(valley, to)) {
			won = true;
			progress.play('win');
			message = `${said}You are at the camp, after ${many(used, unit)}.`;
			phase = 'puzzle';
			return;
		}
		const change = valley.height(to) - before;
		const flat =
			guides && length(valley.gradient(to)) < 1.2
				? ' It is almost flat here, but there is no camp.'
				: '';
		const words = `${said}You moved ${round(long)} m, and you are ${round(Math.abs(change))} m ${change > 0 ? 'higher' : 'lower'}.${flat}`;
		if (level.budget - used < Math.min(...(guides?.sizes ?? [1])))
			return end(`${words} It is getting dark, and you have no ${unit}s left.`);
		message = words;
		if (guides && size > level.budget - used) size = guides.sizes[0];
	}

	function end(words: string) {
		message = words;
		progress.play('lose');
		phase = 'result';
	}

	function answered(right: boolean) {
		allRight &&= right;
		if (puzzle < level.puzzles.length - 1) {
			puzzle += 1;
			return;
		}
		const quick = used <= level.goal;
		progress.won('foggy-valley', number, (1 + Number(allRight) + Number(quick)) as StarCount);
		phase = 'result';
	}

	function again() {
		path = [level.start];
		rate = level.rates[0];
		size = guides?.sizes[0] ?? 1;
		asked = 0;
		used = 0;
		won = false;
		puzzle = 0;
		allRight = true;
		message = level.brief;
		phase = 'walk';
	}
</script>

<LevelFrame game="foggy-valley" level={number} view={phase} {message}>
	{#snippet meters()}
		<Meter
			kind={guides ? 'time' : 'steps'}
			label={guides ? 'Time' : 'Steps'}
			value={left}
			max={level.budget}
			text={guides ? `${left} min` : `${left} left`}
		/>
		<Meter
			kind="height"
			label="Height"
			value={up}
			max={valley.height(level.start)}
			text={`${round(up)} m`}
		/>
	{/snippet}
	{#snippet scene()}
		<div class={['land', { flat: !canShow, clear: phase !== 'walk' }]}>
			{#if canShow}
				<Scene {valley} {path} open={phase !== 'walk'} onfail={() => (canShow = false)} />
			{/if}
			<div class="map">
				<Map
					{valley}
					{path}
					open={phase !== 'walk'}
					next={phase === 'walk' ? next : undefined}
					{label}
				/>
			</div>
		</div>
	{/snippet}

	{#if phase === 'walk'}
		<fieldset>
			<legend>Learning rate (α)</legend>
			<div class="options">
				{#each level.rates as option (option)}
					<label>
						<input type="radio" name="rate" value={option} bind:group={rate} />
						<strong>{option}</strong>
						{#if !guides}<span>{round(length(slope) * option)} m</span>{/if}
					</label>
				{/each}
			</div>
		</fieldset>
		{#if guides}
			<fieldset>
				<legend>Ask for the slope</legend>
				<div class="options">
					{#each guides.sizes as option (option)}
						<label>
							<input
								type="radio"
								name="size"
								value={option}
								disabled={option > left}
								bind:group={size}
							/>
							<strong>{many(option, 'guide')}</strong>
							<span>{option} min</span>
						</label>
					{/each}
				</div>
			</fieldset>
		{/if}
		{#if next}
			<div class="sum">
				<p>new place = place − α × slope</p>
				<p>= {pair(at)} − {rate} × {pair(slope)} = <strong>{pair(next)}</strong></p>
			</div>
		{/if}
		<button type="button" class="btn primary" onclick={go}>
			<Footprints size={20} aria-hidden="true" /> Take the step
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
			game="foggy-valley"
			level={number}
			{won}
			puzzles={allRight}
			goal={`Use ${many(level.goal, unit)} or fewer`}
			reached={used <= level.goal}
			reason={won ? level.why : level.lost}
			lesson={level.lesson}
			onretry={again}
		/>
	{/if}
</LevelFrame>

<style>
	.land {
		position: relative;
		overflow: hidden;
		height: 31dvh;
		min-height: 200px;
		max-height: 520px;
		border-radius: var(--radius);
		background: var(--art-fog);
	}
	.map {
		position: absolute;
		top: var(--space-2);
		right: var(--space-2);
		overflow: hidden;
		width: 36%;
		max-width: 190px;
		aspect-ratio: 1;
		border: 2px solid var(--ink);
		border-radius: var(--radius);
	}
	@media (min-width: 900px) {
		.land {
			height: 46dvh;
		}
	}
	/* The camp must not be behind the map */
	.clear .map {
		width: 24%;
		max-width: 130px;
	}
	/* The map alone, where there is no WebGL */
	.flat .map {
		position: static;
		width: 100%;
		max-width: none;
		height: 100%;
		border: 0;
	}
	fieldset {
		min-width: 0;
		margin: 0;
		padding: 0;
		border: 0;
	}
	legend {
		padding: 0 0 var(--space-1);
		font-weight: 700;
	}
	.options {
		display: grid;
		grid-auto-columns: minmax(0, 1fr);
		grid-auto-flow: column;
		gap: var(--space-2);
	}
	label {
		position: relative;
		display: grid;
		justify-items: center;
		align-content: center;
		min-height: 48px;
		padding: var(--space-1);
		border: 1px solid var(--edge);
		border-radius: var(--radius);
		background: var(--surface);
		line-height: var(--leading-tight);
		text-align: center;
		cursor: pointer;
	}
	label:hover {
		background: var(--surface-muted);
	}
	label:has(:checked) {
		border-color: var(--first-strong);
		background: var(--first-strong);
		color: var(--on-strong);
	}
	label:has(:focus-visible) {
		outline: 3px solid var(--second-ink);
		outline-offset: 2px;
	}
	label:has(:disabled) {
		background: var(--surface-muted);
		color: var(--ink-muted);
		cursor: not-allowed;
	}
	input {
		position: absolute;
		inset: 0;
		margin: 0;
		opacity: 0;
		cursor: inherit;
	}
	label span {
		font-size: var(--text-small);
	}
	.sum {
		padding: var(--space-2) var(--space-3);
		border-radius: var(--radius);
		background: var(--surface-muted);
		font-size: var(--text-small);
	}
	.sum p {
		margin: 0;
	}
	.btn {
		justify-content: center;
		min-height: 48px;
	}
</style>
