<script lang="ts">
	/** One level. The student looks at the answers to a question, asks it, and keeps the animals that fit. */
	import { MessageCircleQuestionMark } from '@lucide/svelte';
	import { progress, type StarCount } from '#lib/stores/games.svelte';
	import type { AnimalName } from '../types';
	import LevelFrame from '../ui/LevelFrame.svelte';
	import Meter from '../ui/Meter.svelte';
	import PuzzleCard from '../ui/PuzzleCard.svelte';
	import Result from '../ui/Result.svelte';
	import Animals from './Animals.svelte';
	import { levels } from './levels';
	import {
		best,
		classOf,
		gain,
		grow,
		hardest,
		mixed,
		nameOf,
		open,
		pure,
		questions,
		ratio,
		split,
		type Node,
		type Question
	} from './rules';
	import Tree from './Tree.svelte';

	let { number }: { number: number } = $props();
	// The page makes a new copy of this for each level
	// svelte-ignore state_referenced_locally
	const level = levels[number - 1];
	const { animals, target, tree, fresh } = level;

	let phase = $state<'ask' | 'puzzle' | 'result'>('ask');
	let root = $state.raw<Node>({ animals });
	/** The node that the next question splits */
	let now = $state.raw<Node>();
	let chosen = $state<Question>();
	let asked = $state<Question[]>([]);
	let won = $state(false);
	let puzzle = $state(0);
	let allRight = $state(true);
	let message = $state(level.brief);

	const left = $derived((now ?? root).animals);
	const show = $derived(phase === 'ask' ? left : won && !tree ? left : tree ? [] : left);
	const done = $derived(tree ? leaves(root).filter((animal) => !left.includes(animal)) : []);
	const bits = $derived(phase === 'ask' ? mixed(left, target) : won ? 0 : mixed(left, target));

	/** The animals in pure leaves */
	function leaves(node: Node): AnimalName[] {
		if (node.branches) return node.branches.flatMap((branch) => leaves(branch.node));
		return pure(node.animals, target) ? node.animals : [];
	}

	const round = (value: number) => `${Number(value.toFixed(2))}`;
	const many = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;
	const inBits = (value: number) => `${round(value)} ${round(value) === '1' ? 'bit' : 'bits'}`;

	const label = $derived(
		`${left.length} of ${animals.length} animals ${tree ? 'to sort now' : 'are left'}: ${left
			.map(
				(animal) => `${nameOf(animal)}${target === 'name' ? '' : ` (${classOf(animal, target)})`}`
			)
			.join(', ')}.`
	);

	/** What the question was worth, and which one was worth more */
	function worth(question: Question) {
		const got = gain(left, question, target);
		if (got < 1e-9)
			return 'All of them gave the same answer or an equal mix, so you gained 0 bits.';
		const list = level.questions.filter((other) => other !== 'tag');
		const top = best(left, list, target);
		const most = gain(left, top, target);
		return got > most - 1e-9
			? `You gained ${inBits(got)}, the most possible.`
			: `You gained ${inBits(got)}. "${questions[top]}" gives ${inBits(most)}.`;
	}

	function ask() {
		if (phase !== 'ask' || !chosen) return;
		const question = chosen;
		asked = [...asked, question];
		chosen = undefined;
		if (fresh && question === 'tag') {
			return end(
				`Its tag is 99, and no animal on the cards has it. The gain was ${inBits(gain(left, 'tag', target))}, but the gain ratio only ${round(ratio(left, 'tag', target))}.`
			);
		}
		const value = worth(question);
		let words: string;
		if (tree) {
			root = grow(root, now ?? root, question);
			const next = open(root, target);
			words = value;
			if (!next) return win(`${words} Every animal is in the right group.`);
			now = next;
			words += ` Next, split these ${many(next.animals.length, 'animal')}.`;
		} else {
			const { answer: said, node } = hardest(split(left, question), target);
			now = node;
			words = `${said === 'Yes' || said === 'No' ? said : `It has ${said}`}. ${value}`;
			if (pure(node.animals, target))
				return win(
					target === 'name'
						? `${words} It is the ${nameOf(node.animals[0]).toLowerCase()}.`
						: `${words} It eats ${classOf(node.animals[0], target).toLowerCase()}.`
				);
		}
		if (asked.length >= level.budget)
			return end(
				`${words} You have no questions left, and ${many(left.length, 'animal')} ${left.length === 1 ? 'is' : 'are'} still mixed.`
			);
		message = words;
		progress.play('move');
	}

	function win(words: string) {
		won = true;
		message = words;
		progress.play('win');
		phase = 'puzzle';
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
		const few = asked.length <= level.goal;
		progress.won('twenty-questions', number, (1 + Number(allRight) + Number(few)) as StarCount);
		phase = 'result';
	}

	function again() {
		root = { animals };
		now = undefined;
		chosen = undefined;
		asked = [];
		won = false;
		puzzle = 0;
		allRight = true;
		message = level.brief;
		phase = 'ask';
	}
</script>

<LevelFrame game="twenty-questions" level={number} view={phase} {message}>
	{#snippet meters()}
		<Meter
			kind="questions"
			label="Questions"
			value={level.budget - asked.length}
			max={level.budget}
			text={`${level.budget - asked.length} left`}
		/>
		<Meter
			kind="mystery"
			label="Entropy"
			value={bits}
			max={mixed(animals, target)}
			text={inBits(bits)}
		/>
	{/snippet}
	{#snippet scene()}
		<Animals
			{animals}
			left={show}
			done={won && tree ? animals : done}
			{target}
			question={chosen}
			{label}
		/>
	{/snippet}

	{#if phase === 'ask'}
		<fieldset>
			<legend>{tree ? 'Choose the question for this branch' : 'Choose your next question'}</legend>
			<div class="options">
				{#each level.questions as question (question)}
					<label>
						<input
							type="radio"
							name="question"
							value={question}
							checked={question === chosen}
							onchange={() => (chosen = question)}
						/>
						{questions[question]}
					</label>
				{/each}
			</div>
		</fieldset>
		<button type="button" class="btn primary" onclick={ask} disabled={!chosen}>
			<MessageCircleQuestionMark size={20} aria-hidden="true" /> Ask it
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
			game="twenty-questions"
			level={number}
			{won}
			puzzles={allRight}
			goal={`Use ${many(level.goal, 'question')} or fewer`}
			reached={asked.length <= level.goal}
			reason={won ? level.why : level.lost}
			lesson={level.lesson}
			onretry={again}
		/>
	{/if}
	{#if tree && asked.length}
		<div class="tree">
			<h2>Your tree</h2>
			<Tree node={root} now={phase === 'ask' ? now : undefined} {target} />
		</div>
	{/if}
</LevelFrame>

<style>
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
		grid-template-columns: 1fr 1fr;
		gap: var(--space-2);
	}
	label {
		position: relative;
		display: grid;
		align-content: center;
		min-height: 40px;
		padding: var(--space-1) var(--space-2);
		border: 1px solid var(--edge);
		border-radius: var(--radius);
		background: var(--surface);
		line-height: var(--leading-tight);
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
	.tree {
		padding: var(--space-2) var(--space-3);
		border-radius: var(--radius);
		background: var(--surface-muted);
		font-size: var(--text-small);
	}
	h2 {
		margin: 0;
		font-size: var(--text-body);
	}
</style>
