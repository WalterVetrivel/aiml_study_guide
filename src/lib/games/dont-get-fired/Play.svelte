<script lang="ts">
	/** One quarter of Don't Get Fired. For each task the student chooses the type, the model and the reason. */
	import { tick } from 'svelte';
	import { ArrowRight } from '@lucide/svelte';
	import { shuffle } from '#lib/engines/ml/metrics';
	import { progress, type StarCount } from '#lib/stores/games.svelte';
	import Office from '../art/Office.svelte';
	import type { Mood, Verdict } from '../types';
	import LevelFrame from '../ui/LevelFrame.svelte';
	import Meter from '../ui/Meter.svelte';
	import Result from '../ui/Result.svelte';
	import { levels } from './levels';
	import Report from './Report.svelte';
	import {
		finish,
		lakh,
		mistake,
		quarterEnd,
		SHARP,
		startQuarter,
		TARGET,
		TRUST,
		type End
	} from './rules';
	import type { Choice } from './tasks';
	import type { Run } from './models';

	let { number }: { number: number } = $props();
	// The page makes a new copy of this for each level
	// svelte-ignore state_referenced_locally
	const level = levels[number - 1];

	const mix = <T,>(list: T[]) => shuffle(list, Math.random);

	let order = $state.raw(mix(level.tasks));
	let turn = $state(0);
	let quarter = $state.raw(startQuarter());
	let phase = $state<'type' | 'model' | 'reason' | 'report' | 'result'>('type');
	let end = $state<End>();
	let message = $state(level.brief);
	/** Types that the boss has refused for this task */
	let refused = $state<string[]>([]);
	let choice = $state.raw<Choice>();
	let run = $state.raw<Run>();
	/** What the boss says about the last answer */
	let last = $state<'good' | 'bad'>();
	let goodReasons = $state(0);
	/** The task that went wrong, whose topic helps before the next try */
	let failed = $state.raw<(typeof level.tasks)[number]>();
	let heading = $state<HTMLElement>();
	let main = $state<HTMLButtonElement>();

	const task = $derived(order[turn]);
	const models = $derived(mix(task.choices));
	const reasons = $derived(choice?.why ? mix([choice.why, ...task.excuses]) : []);
	const won = $derived(end === 'won');
	const fired = $derived(end === 'trust' || end === 'money');

	const boss = $derived.by((): Mood => {
		if (phase === 'result') return won ? 'happy' : 'angry';
		if (last === 'bad' || (phase === 'report' && choice?.fit === 'trap')) return 'angry';
		if (phase === 'report') return choice?.fit === 'best' ? 'happy' : 'calm';
		return phase === 'reason' ? 'thinking' : 'calm';
	});
	const analyst = $derived.by((): Mood => {
		if (phase === 'result') return won ? 'happy' : 'worried';
		if (phase === 'report') return choice?.fit === 'trap' ? 'worried' : 'happy';
		return last === 'bad' ? 'worried' : 'calm';
	});
	const verdict = $derived.by((): Verdict | undefined => {
		if (phase === 'report') return choice?.fit === 'trap' ? 'rejected' : 'approved';
		return phase === 'type' && last === 'bad' ? 'rejected' : undefined;
	});

	const focus = (what: () => HTMLElement | undefined) =>
		void tick().then(() => what()?.focus({ preventScroll: true }));

	function chooseType(name: string) {
		if (refused.includes(name)) return;
		if (name === task.types[task.type]) {
			last = 'good';
			progress.play('right');
			message = 'Yes, that is right. Now choose how to do it.';
			phase = 'model';
			focus(() => heading);
			return;
		}
		refused = [...refused, name];
		quarter = mistake(quarter);
		last = 'bad';
		progress.play('wrong');
		message = `No. ${task.hint} You lose 1 trust.`;
		if (quarterEnd(quarter, level.tasks.length)) {
			failed = task;
			close();
		}
	}

	function chooseModel(model: Choice) {
		choice = model;
		last = undefined;
		progress.play('move');
		if (model.why) {
			message = 'Hmm. Tell me why you chose it.';
			phase = 'reason';
			focus(() => heading);
		} else work('Fine, we tried it. What is this?');
	}

	function chooseReason(reason: string) {
		if (reason === choice?.why) {
			last = 'good';
			goodReasons += 1;
			work('A good reason. The plan is approved.');
			return;
		}
		last = 'bad';
		quarter = mistake(quarter);
		if (quarterEnd(quarter, level.tasks.length)) {
			failed = task;
			message = `No. The reason is: ${choice?.why}. You lose 1 trust.`;
			progress.play('wrong');
			close();
		} else work(`No. The reason is: ${choice?.why}. You lose 1 trust, but we will try the plan.`);
	}

	/** Trains the model and tries it on the new cases */
	function work(says: string) {
		if (!choice) return;
		run = choice.run(task.seeds[Math.floor(Math.random() * task.seeds.length)]);
		quarter = finish(quarter, choice.fit, run.hits.filter(Boolean).length);
		if (choice.fit === 'trap') failed ??= task;
		progress.play(choice.fit === 'trap' || last === 'bad' ? 'wrong' : 'right');
		message = says;
		phase = 'report';
		focus(() => main);
	}

	function next() {
		if (quarterEnd(quarter, level.tasks.length)) return close();
		turn += 1;
		refused = [];
		choice = undefined;
		last = undefined;
		message = `Here is your next task. We have ${lakh(quarter.money)}.`;
		phase = 'type';
		focus(() => heading);
	}

	const perfect = $derived(goodReasons === level.tasks.length);
	const reached = $derived(quarter.money >= SHARP);

	function close() {
		end = quarterEnd(quarter, level.tasks.length);
		progress.play(end === 'won' ? 'win' : 'lose');
		if (end === 'won') {
			message = `${lakh(quarter.money)}! ${number === levels.length ? 'What a year. You are our star analyst.' : 'Well done. See you next quarter.'}`;
			progress.won('dont-get-fired', number, (1 + Number(perfect) + Number(reached)) as StarCount);
		} else if (end === 'target') message = `We have only ${lakh(quarter.money)}. I expected more.`;
		else message = `${end === 'trust' ? message : 'We have no money left.'} You are fired!`;
		phase = 'result';
	}

	function again() {
		order = mix(level.tasks);
		turn = 0;
		quarter = startQuarter();
		end = undefined;
		refused = [];
		choice = undefined;
		last = undefined;
		goodReasons = 0;
		failed = undefined;
		message = level.brief;
		phase = 'type';
		focus(() => heading);
	}

	const reason = $derived.by(() => {
		if (won) return level.why;
		if (end === 'trust')
			return 'You made three mistakes. Before you choose, ask what the boss wants: a number, a label, groups, or things that go together.';
		if (end === 'money')
			return 'Two plans failed, and each one cost ₹2 lakh. Read the task again, and look for the model that fits it.';
		return failed
			? `One failed plan cost ₹2 lakh, so you could not reach ${lakh(TARGET)}. Try the task “${failed.title}” again with another model.`
			: `Your plans worked, but better models earn more. You need ${lakh(TARGET)}.`;
	});
	const steps = { type: 1, model: 2, reason: 3 };
</script>

<LevelFrame
	game="dont-get-fired"
	level={number}
	view={phase === 'result' ? 'result' : `${turn}`}
	{message}
>
	{#snippet meters()}
		<Meter kind="trust" label="Trust" value={quarter.trust} max={TRUST} />
		<Meter
			kind="money"
			label="Money"
			value={quarter.money}
			max={TARGET}
			text={`${quarter.money / 100} of ${TARGET / 100} lakh`}
		/>
	{/snippet}
	{#snippet scene()}
		<svg class="office" viewBox="0 0 480 270" aria-hidden="true">
			<Office {boss} {analyst} {verdict} {fired} />
		</svg>
	{/snippet}

	{#if phase === 'result'}
		<Result
			game="dont-get-fired"
			level={number}
			{won}
			puzzles={perfect}
			puzzleGoal="Give the boss two good reasons"
			goal={`Finish with ${lakh(SHARP)}`}
			{reached}
			{reason}
			lesson={(failed ?? level.tasks[0]).lesson}
			onretry={again}
		/>
	{:else if phase === 'report' && run && choice}
		<Report
			hits={run.hits}
			cases={task.cases}
			fit={choice.fit}
			text={choice.report(run.hits.filter(Boolean).length, run.extra ?? 0)}
		/>
		<button type="button" class="btn primary" bind:this={main} onclick={next}>
			{quarterEnd(quarter, level.tasks.length) ? 'End of the quarter' : 'Next task'}
			<ArrowRight size={18} aria-hidden="true" />
		</button>
	{:else if phase !== 'report'}
		<div class="task">
			<h2>Task {turn + 1} of {level.tasks.length}: {task.title}</h2>
			<p>{task.brief}</p>
		</div>
		<div class="step" role="group" aria-labelledby="step">
			<h3 id="step" tabindex="-1" bind:this={heading}>
				<span class="count">Step {steps[phase]} of 3</span>
				{#if phase === 'type'}{task.question}
				{:else if phase === 'model'}What will you use?
				{:else}Why “{choice?.name}”?{/if}
			</h3>
			{#if phase === 'type'}
				<div class="options short">
					{#each task.types as name (name)}
						<button
							type="button"
							class="btn"
							aria-disabled={refused.includes(name)}
							onclick={() => chooseType(name)}
						>
							{name}
						</button>
					{/each}
				</div>
			{:else if phase === 'model'}
				<div class="options">
					{#each models as model (model.name)}
						<button type="button" class="btn" onclick={() => chooseModel(model)}>
							{model.name}
						</button>
					{/each}
				</div>
			{:else}
				<div class="options">
					{#each reasons as reason (reason)}
						<button type="button" class="btn" onclick={() => chooseReason(reason)}>{reason}</button>
					{/each}
				</div>
			{/if}
		</div>
	{/if}
</LevelFrame>

<style>
	h2,
	h3,
	p {
		margin: 0;
	}
	h2,
	h3 {
		font-size: var(--text-body);
		line-height: var(--leading-tight);
	}
	h3:focus:not(:focus-visible) {
		outline: none;
	}
	.count {
		display: block;
		color: var(--ink-muted);
		font-family: var(--font-sans);
		font-size: var(--text-small);
		font-weight: 500;
	}
	.office {
		display: block;
		width: 100%;
		border-radius: var(--radius);
	}
	.task,
	.step {
		display: grid;
		gap: var(--space-2);
	}
	.options {
		display: grid;
		gap: var(--space-2);
	}
	.short {
		grid-template-columns: 1fr 1fr;
	}
	.options .btn {
		justify-content: flex-start;
		line-height: var(--leading-tight);
		text-align: left;
	}
	.btn.primary {
		justify-content: center;
	}
	@media (max-width: 899px) {
		.office {
			/* Low enough to leave room for the answers on a phone */
			height: 150px;
			background: var(--second-tint);
		}
		.task p {
			font-size: var(--text-small);
			line-height: var(--leading-tight);
		}
	}
</style>
