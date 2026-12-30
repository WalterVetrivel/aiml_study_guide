<script lang="ts">
	/** One town. The student plans the hubs, and then k-means assigns the houses and moves the hubs. */
	import { ChevronsRight, House, Move, Store } from '@lucide/svelte';
	import { progress, type StarCount } from '#lib/stores/games.svelte';
	import LevelFrame from '../ui/LevelFrame.svelte';
	import Meter from '../ui/Meter.svelte';
	import PuzzleCard from '../ui/PuzzleCard.svelte';
	import Result from '../ui/Result.svelte';
	import Elbow from './Elbow.svelte';
	import { levels, type Task } from './levels';
	import Map from './Map.svelte';
	import { distance, letter, REACH, run, spread, type Day } from './rules';

	let { number }: { number: number } = $props();
	// The page makes a new copy of this for each level
	// svelte-ignore state_referenced_locally
	const level = levels[number - 1];
	const { houses, spots, rounds, budget } = level;
	const counts = Array.isArray(level.hubs) ? level.hubs : [level.hubs];

	const opening = rounds ? 'hand' : 'plan';
	let phase = $state<'hand' | 'plan' | 'run' | 'puzzle' | 'result'>(opening);
	let count = $state(counts[0]);
	let chosen = $state<number[]>([]);
	/** The number of the house in the list of the level, or -1 for none */
	let courier = $state(-1);
	let left = $state(level.days);
	let day = $state.raw<Day>();
	/** The step of k-means that the map shows */
	let at = $state(0);
	let won = $state(false);
	let puzzle = $state(0);
	let allRight = $state(true);
	let message = $state(level.brief);

	/* Level 1, by hand */
	const byHand = rounds ? run({ houses, hubs: level.start! }) : undefined;
	let round = $state(0);
	let turn = $state(0);
	const task = $derived<Task | undefined>(phase === 'hand' ? rounds?.[round]?.[turn] : undefined);
	const total = rounds?.flat().length ?? 0;
	const solved = $derived(
		(rounds ?? []).slice(0, round).flat().length + (phase === 'hand' ? turn : 0)
	);

	const apart = $derived(courier < 0 ? undefined : level.apart![courier]);
	const ready = $derived(!spots || chosen.length === count);
	const starts = $derived(
		level.start ??
			(spots ? chosen.map((house) => houses[house]) : phase === 'plan' ? [] : spread(houses, count))
	);
	/** What the map shows */
	const view = $derived.by(() => {
		if (byHand && phase === 'hand') {
			const before = byHand.steps[round];
			const known = round === 0 ? houses.map(() => undefined) : before.assignments;
			const now = rounds![round].slice(0, turn);
			const hubOf = known.map((hub, i) =>
				now.some((done) => done.kind === 'house' && done.house === i)
					? byHand.steps[round + 1].assignments[i]
					: hub
			);
			return { hubs: before.centroids, hubOf };
		}
		const steps = byHand?.steps ?? day?.steps;
		if (!steps || phase === 'plan') return { hubs: starts, hubOf: houses.map(() => undefined) };
		const step = steps[byHand ? steps.length - 1 : at];
		return {
			hubs: step.centroids,
			hubOf:
				phase === 'run' && at === 0
					? houses.map(() => undefined)
					: step.assignments.map((hub) => (hub < 0 ? undefined : hub))
		};
	});
	const over = $derived(phase === 'puzzle' || phase === 'result');
	const late = $derived(over && day ? day.late : []);

	const rupees = (value: number) => `₹${value.toLocaleString('en-IN')}`;
	const many = (value: number, word: string) => `${value} ${word}${value === 1 ? '' : 's'}`;
	const km = (value: number) => `${value.toFixed(1)} km`;

	const label = $derived(
		`Map of the town with ${houses.length} houses. ${
			view.hubs.length
				? view.hubs
						.map((hub, i) => {
							const own = view.hubOf.filter((other) => other === i).length;
							return `Hub ${letter(i)} is at (${hub.map((v) => v.toFixed(1)).join(', ')}) and has ${many(own, 'house')}.`;
						})
						.join(' ')
				: 'There are no hubs yet.'
		}${
			spots
				? ` Starts: ${spots.map((house, i) => `${i + 1} at (${houses[house].join(', ')})`).join('; ')}.`
				: ''
		}${late.length ? ` ${many(late.length, 'pizza')} late.` : ''}`
	);

	/* By hand */
	function reply(right: boolean, words: string) {
		if (!right) {
			left -= 1;
			progress.play('wrong');
			if (left <= 0) return end(`${words} That is the third late pizza.`);
			message = words;
			return;
		}
		progress.play('right');
		message = words;
		if (turn < rounds![round].length - 1) {
			turn += 1;
			return;
		}
		const next = rounds![round + 1]?.[0];
		turn = 0;
		round += 1;
		if (!next) {
			won = true;
			progress.play('win');
			message = `${words} Now no house changes its hub, so k-means stops.`;
			phase = 'puzzle';
			return;
		}
		message =
			next.kind === 'move'
				? `${words} The other houses also went to their nearest hub.`
				: `${words} The other hub moved too.`;
	}

	function send(hub: number) {
		if (task?.kind !== 'house') return;
		const { centroids, assignments } = byHand!.steps[round + 1];
		const ways = centroids.map((place) => distance(houses[task.house], place));
		const right = assignments[task.house] === hub;
		reply(
			right,
			`${right ? 'Right' : 'Too far'}: ${km(ways[0])} to hub A, and ${km(ways[1])} to hub B.`
		);
	}

	function moveTo(place: number) {
		if (task?.kind !== 'move') return;
		const own = byHand!.steps[round + 1].assignments.filter((hub) => hub === task.hub).length;
		const right = place === task.right;
		reply(
			right,
			right
				? `Right: this is the mean of the ${own} houses of hub ${letter(task.hub)}.`
				: `Not there. The hub moves to the mean of its own ${own} houses.`
		);
	}

	/* A day */
	function choose(house: number) {
		chosen = chosen.includes(house)
			? chosen.filter((other) => other !== house)
			: [...chosen, house];
	}
	function setCount(value: number) {
		count = value;
		chosen = chosen.slice(0, value);
	}

	function openHubs() {
		if (!ready) return;
		day = run({
			houses,
			hubs: level.start ?? (spots ? chosen.map((i) => houses[i]) : spread(houses, count)),
			apart
		});
		at = 0;
		phase = 'run';
		message = `${many(day.steps[0].centroids.length, 'hub')} opened. Now k-means takes turns: assign, then move.`;
		progress.play('move');
	}

	function next() {
		if (!day) return;
		at += 1;
		progress.play('move');
		const { phase: kind, sse } = day.steps[at];
		message = `${kind === 'assign' ? 'Each house has its nearest hub.' : 'Each hub is in the middle of its houses.'} The error is ${sse.toFixed(0)}.`;
		if (at === day.steps.length - 1) finish();
	}
	function skip() {
		if (!day) return;
		at = day.steps.length - 1;
		finish();
	}

	function finish() {
		if (!day) return;
		const { late, cost } = day;
		left -= 1;
		const words = [
			'No house changes its hub, so k-means stops.',
			late.length ? `${many(late.length, 'pizza')} came late.` : 'Every pizza is on time.',
			budget ? `The day costs ${rupees(cost)}${cost > budget ? ', which is too much' : ''}.` : ''
		]
			.filter(Boolean)
			.join(' ');
		if (!late.length && cost <= (budget ?? Infinity)) {
			won = true;
			progress.play('win');
			message = words;
			phase = 'puzzle';
			return;
		}
		if (left <= 0) return end(words);
		progress.play('wrong');
		message = `${words} Change your plan.`;
	}

	/** The day is over, but there is another one */
	const again = $derived(phase === 'run' && !!day && at === day.steps.length - 1);
	function replan() {
		phase = 'plan';
		day = undefined;
		at = 0;
		message = level.brief;
	}

	function end(words: string) {
		message = words;
		progress.play('lose');
		phase = 'result';
	}

	const perfect = $derived(rounds ? left === level.days : left === level.days - 1);
	function answered(right: boolean) {
		allRight &&= right;
		if (puzzle < level.puzzles.length - 1) {
			puzzle += 1;
			return;
		}
		progress.won('pizza-hubs', number, (1 + Number(allRight) + Number(perfect)) as StarCount);
		phase = 'result';
	}

	function restart() {
		phase = opening;
		count = counts[0];
		chosen = [];
		courier = -1;
		left = level.days;
		day = undefined;
		at = 0;
		round = 0;
		turn = 0;
		won = false;
		puzzle = 0;
		allRight = true;
		message = level.brief;
	}
</script>

<LevelFrame game="pizza-hubs" level={number} view={phase === 'run' ? 'plan' : phase} {message}>
	{#snippet meters()}
		{#if rounds}
			<Meter
				kind="late"
				label="Late pizzas"
				value={level.days - left}
				max={level.days}
				text={`${level.days - left} of ${level.days}`}
			/>
			<Meter kind="parcels" label="Orders" value={solved} max={total} />
		{:else}
			<Meter kind="days" label="Days" value={left} max={level.days} text={`${left} left`} />
			{#if budget}
				<Meter
					kind="money"
					label="Limit"
					value={day && (over || again) ? Math.min(day.cost, budget) : 0}
					max={budget}
					text={rupees(budget)}
				/>
			{:else}
				<Meter
					kind="late"
					label="Late pizzas"
					value={over || again ? (day?.late.length ?? 0) : 0}
					max={houses.length}
					text={over || again ? `${day?.late.length ?? 0}` : '–'}
				/>
			{/if}
		{/if}
	{/snippet}
	{#snippet scene()}
		<Map
			small={number === 5 && phase === 'plan'}
			{houses}
			hubs={view.hubs}
			hubOf={view.hubOf}
			late={again ? day!.late : late}
			apart={phase === 'hand' ? undefined : apart}
			numbered={phase !== 'plan' ? [] : (spots ?? level.apart ?? [])}
			{chosen}
			asked={task?.kind === 'house' ? task.house : undefined}
			places={task?.kind === 'move' ? task.places : []}
			circles={!rounds && (over || again)}
			{label}
		/>
	{/snippet}

	{#if task}
		<div class="ask" role="group" aria-labelledby="task">
			<h2 id="task">
				{task.kind === 'house'
					? 'Which hub is nearest to the house in the ring?'
					: `Where does hub ${letter(task.hub)} move?`}
			</h2>
			<div class="options">
				{#if task.kind === 'house'}
					{#each { length: view.hubs.length }, i (i)}
						<button type="button" class="btn" onclick={() => send(i)}>
							<Store size={18} aria-hidden="true" /> Hub {letter(i)}
						</button>
					{/each}
				{:else}
					{#each { length: task.places.length }, i (i)}
						<button type="button" class="btn" onclick={() => moveTo(i)}>
							Place {i + 1}
						</button>
					{/each}
				{/if}
			</div>
		</div>
	{:else if phase === 'plan'}
		{#if counts.length > 1}
			<fieldset>
				<legend>Number of hubs (K)</legend>
				<div class="options">
					{#each counts as option (option)}
						<label>
							<input
								type="radio"
								name="hubs"
								value={option}
								checked={option === count}
								onchange={() => setCount(option)}
							/>
							{option}
						</label>
					{/each}
				</div>
			</fieldset>
		{/if}
		{#if spots}
			<fieldset>
				<legend>Starts: {chosen.length} of {count} chosen</legend>
				<div class="options">
					{#each spots as house, i (house)}
						<label>
							<input
								type="checkbox"
								checked={chosen.includes(house)}
								disabled={chosen.length >= count && !chosen.includes(house)}
								onchange={() => choose(house)}
							/>
							<span class="visually-hidden">Start</span>
							{i + 1}
						</label>
					{/each}
				</div>
			</fieldset>
		{/if}
		{#if level.apart}
			<fieldset>
				<legend>Own courier</legend>
				<div class="options">
					<label>
						<input type="radio" name="apart" value={-1} bind:group={courier} /> Nobody
					</label>
					{#each level.apart as house, i (house)}
						<label>
							<input type="radio" name="apart" value={i} bind:group={courier} />
							{spots ? ['Left', 'Middle', 'Far right'][i] : `House ${i + 1}`}
						</label>
					{/each}
				</div>
			</fieldset>
		{/if}
		<button type="button" class="btn primary" onclick={openHubs} disabled={!ready}>
			<Store size={20} aria-hidden="true" /> Open the hubs
		</button>
	{:else if phase === 'run' && day}
		{#if again}
			<p class="note">
				A pizza is late if the house is more than {REACH} km from its hub. The circles show this.
			</p>
			<button type="button" class="btn primary" onclick={replan}>
				<Store size={20} aria-hidden="true" /> Plan the next day
			</button>
		{:else}
			<button type="button" class="btn primary" onclick={next}>
				{#if day.steps[at + 1].phase === 'assign'}
					<House size={20} aria-hidden="true" /> Assign the houses
				{:else}
					<Move size={20} aria-hidden="true" /> Move the hubs
				{/if}
			</button>
			<button type="button" class="btn" onclick={skip}>
				<ChevronsRight size={20} aria-hidden="true" /> Run to the end
			</button>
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
			game="pizza-hubs"
			level={number}
			{won}
			puzzles={allRight}
			goal={rounds ? 'No late pizza' : 'Win on the first day'}
			reached={perfect}
			reason={won ? level.why : level.lost}
			lesson={level.lesson}
			onretry={restart}
		/>
	{/if}
	{#if number === 3 && won}
		<Elbow
			errors={counts.map((k) => run({ houses, hubs: spread(houses, k) }).error)}
			best={count}
		/>
	{/if}
</LevelFrame>

<style>
	h2,
	.note {
		margin: 0;
	}
	h2 {
		font-size: var(--text-body);
		line-height: var(--leading-tight);
	}
	.note {
		color: var(--ink-muted);
		font-size: var(--text-small);
	}
	.ask {
		display: grid;
		gap: var(--space-2);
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
		align-content: center;
		min-height: 38px;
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
	label:has(:disabled) {
		background: var(--surface-muted);
		color: var(--ink-muted);
		cursor: not-allowed;
	}
	label:has(:focus-visible) {
		outline: 3px solid var(--second-ink);
		outline-offset: 2px;
	}
	input {
		position: absolute;
		inset: 0;
		margin: 0;
		opacity: 0;
		cursor: inherit;
	}
	.btn {
		justify-content: center;
		min-height: 48px;
	}
</style>
