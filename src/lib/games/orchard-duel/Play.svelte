<script lang="ts">
	/** One level of Orchard Duel. In levels 1 and 2 the student climbs, and in levels 3 to 5 they search with a saw. */
	import { tick } from 'svelte';
	import { ArrowRight, Scissors, Search as Look } from '@lucide/svelte';
	import type { GameNode } from '#lib/engines/games/gameTree';
	import { progress, type StarCount } from '#lib/stores/games.svelte';
	import Orchard from '../art/Orchard.svelte';
	import LevelFrame from '../ui/LevelFrame.svelte';
	import Meter from '../ui/Meter.svelte';
	import PuzzleCard from '../ui/PuzzleCard.svelte';
	import Result from '../ui/Result.svelte';
	import { levels } from './levels';
	import {
		bestMove,
		canCut,
		check,
		cut,
		fastest,
		here,
		inOrder,
		MANGOES,
		minutes,
		startSearch,
		worth,
		type Search
	} from './rules';

	let { number }: { number: number } = $props();
	// The page makes a new copy of this for each level
	// svelte-ignore state_referenced_locally
	const level = levels[number - 1];
	const saw = level.kind === 'saw' ? level : undefined;
	const total = level.trees.length;

	/** "order" waits for the order of the big branches, "play" for a move, and "shown" has the answer of a tree */
	let phase = $state<'order' | 'play' | 'shown' | 'puzzle' | 'result'>(
		saw?.guesses ? 'order' : 'play'
	);
	let turn = $state(0);
	let tree = $state.raw(level.trees[0]);
	/** The moves on this tree, in levels 1 and 2 */
	let path = $state.raw<GameNode[]>([]);
	let mangoes = $state(0);
	let picked = $state(0);
	let search = $state.raw(startSearch(level.trees[0]));
	/** Minutes that the trees before this one took */
	let spent = $state(0);
	let order = $state.raw<string[]>([]);
	/** Nothing yet that costs the third star */
	let perfect = $state(true);
	let won = $state(false);
	let puzzle = $state(0);
	let allRight = $state(true);
	let message = $state(level.brief);
	let heading = $state<HTMLElement>();
	let main = $state<HTMLButtonElement>();

	const ends = $derived(turn + Number(phase !== 'play' && phase !== 'order'));
	const node = $derived(path.at(-1) ?? tree);
	const at = $derived(here(search));
	const coming = $derived(at?.node.children?.[at.next]);
	const left = $derived(
		saw ? Math.max(0, saw.minutes - spent - (phase === 'order' ? 0 : minutes(search))) : 0
	);

	/** The mangoes at every end */
	const all = (from: GameNode): [string, number][] =>
		from.children ? from.children.flatMap(all) : [[from.id, from.value ?? 0]];
	const values = $derived(
		saw ? (phase === 'order' ? {} : search.values) : Object.fromEntries(all(tree))
	);

	const say = (from: GameNode): string =>
		from.children
			? `${from.id === 'trunk' ? 'Tree' : `Branch ${from.id}`}: ${from.children.map(say).join(', ')}.`
			: `${from.id} has ${values[from.id] ?? (saw && search.cut.includes(from.id) ? 'been cut' : 'a hidden number')}`;
	const label = $derived(say(tree));

	const student = $derived(phase === 'result' ? (won ? 'cheer' : 'shrug') : 'stand');
	const robot = $derived(
		phase === 'result' ? (won ? 'flat' : 'happy') : phase === 'shown' ? 'ready' : 'thinking'
	);

	const plenty = (count: number) => `${count} ${count === 1 ? 'mango' : 'mangoes'}`;
	const sign = (value: number) =>
		Math.abs(value) === Infinity ? (value > 0 ? '+∞' : '−∞') : value;
	const focus = (what: () => HTMLElement | undefined) =>
		void tick().then(() => what()?.focus({ preventScroll: true }));

	/* Levels 1 and 2 */
	function pick(child: GameNode) {
		if (phase !== 'play') return;
		const best = bestMove(node, true);
		const slip = worth(child, false) < worth(best, false);
		if (slip) perfect = false;
		let now = child;
		const moves = [child];
		let words = '';
		if (child.children) {
			now = bestMove(child, false);
			moves.push(now);
			words = `You chose ${child.id}. The robot chose ${now.children ? `branch ${now.id}` : `the ${now.value}`}.`;
		}
		path = [...path, ...moves];
		if (now.children) {
			progress.play('move');
			message = `${words} Your turn again.`;
			focus(() => heading);
			return;
		}
		picked = now.value ?? 0;
		mangoes += picked;
		const top = worth(tree, true);
		progress.play(picked === top ? 'right' : 'wrong');
		message = `${words} You get ${plenty(picked)}, and the robot gets ${MANGOES - picked}. ${
			picked === top
				? 'That is the most you can get here.'
				: `You could get ${top} with branch ${bestMove(tree, true).id}.`
		}`.trim();
		phase = 'shown';
		focus(() => main);
	}

	/* Levels 3 to 5 */
	function choose(id: string) {
		const ids = tree.children!.map((child) => child.id);
		order = [...order, id];
		if (order.length === ids.length - 1)
			order = [...order, ids.find((other) => !order.includes(other))!];
		progress.play('move');
		if (order.length < ids.length) {
			message = `${id} is first. Which branch is next?`;
			return;
		}
		tree = inOrder(tree, order);
		search = startSearch(tree);
		phase = 'play';
		message = `Your order is ${order.join(', ')}. ${news(search)}`;
		after();
	}

	/** What a check found, such as "B1 has 2 mangoes. B is worth 2." */
	const news = ({ news }: Search) =>
		news
			.filter(({ id }) => id !== 'trunk')
			.map(({ id, value }) =>
				/\d/.test(id) ? `${id} has ${plenty(value)}.` : `${id} is worth ${value}.`
			)
			.join(' ');

	function look() {
		const free = canCut(search);
		const now = at;
		search = check(search);
		if (free) perfect = false;
		progress.play(free ? 'wrong' : 'move');
		message = `${news(search)}${free && now ? ` This check was not needed: α = ${sign(now.alpha)} and β = ${sign(now.beta)}.` : ''}`;
		after();
	}

	function trim() {
		if (!at) return;
		const { node: branch, mine, alpha, beta } = at;
		const right = canCut(search);
		search = cut(search);
		const numbers = `α = ${sign(alpha)} and β = ${sign(beta)}`;
		if (!right) {
			perfect = false;
			progress.play('wrong');
			message = `Do not cut here. ${numbers}, so the next part can still change the answer. You lose 2 minutes.`;
			after();
			return;
		}
		progress.play('clean');
		message = mine
			? `Good cut. You get ${alpha} or more in ${branch.id}, but the robot has a branch where you get ${beta}. It will not come here.`
			: `Good cut. The robot holds ${branch.id} to ${beta} or less, and you already have ${alpha}.`;
		after();
	}

	function after() {
		if (!here(search)) {
			if (!saw || spent + minutes(search) > saw.minutes) return end(false);
			message = `${message} The tree is worth ${search.values.trunk}, so your best move is ${bestMove(tree, true).id}.`;
			phase = 'shown';
			focus(() => main);
		} else if (!left) end(false);
		else focus(() => heading);
	}

	/* Both */
	function next() {
		if (turn === total - 1) return end(saw ? true : mangoes > (total * MANGOES) / 2);
		spent += minutes(search);
		turn += 1;
		plant();
		message = saw
			? saw.guesses
				? 'Here is the next tree. Choose the first branch to search.'
				: `Here is the next tree. ${news(search)}`
			: 'Here is the next tree. Where will the robot send you?';
		// The first check of a new tree also takes a minute
		if (saw && phase === 'play') after();
		else focus(() => heading);
	}

	function plant() {
		tree = level.trees[turn];
		path = [];
		order = [];
		search = startSearch(tree);
		phase = saw?.guesses ? 'order' : 'play';
	}

	function end(win: boolean) {
		won = win;
		progress.play(win ? 'win' : 'lose');
		if (win)
			message = saw
				? `You searched every tree with ${left} ${left === 1 ? 'minute' : 'minutes'} left.`
				: `You have ${mangoes} mangoes, and the robot has ${total * MANGOES - mangoes}.`;
		else
			message = saw
				? `${message} Your time is over.`
				: `You have only ${mangoes} mangoes, and the robot has ${total * MANGOES - mangoes}.`;
		phase = win ? 'puzzle' : 'result';
	}

	function answered(right: boolean) {
		allRight &&= right;
		if (puzzle < level.puzzles.length - 1) {
			puzzle += 1;
			return;
		}
		progress.won('orchard-duel', number, (1 + Number(allRight) + Number(reached)) as StarCount);
		phase = 'result';
	}

	function again() {
		turn = 0;
		mangoes = 0;
		spent = 0;
		perfect = true;
		puzzle = 0;
		allRight = true;
		message = level.brief;
		plant();
		focus(() => heading);
	}

	const quickest = saw
		? level.trees.reduce((sum, tree) => {
				const ids = tree.children!.map(({ id }) => id);
				const guess = saw.guesses?.[level.trees.indexOf(tree)];
				return (
					sum +
					fastest(
						guess
							? inOrder(
									tree,
									ids.sort((a, b) => guess[b] - guess[a])
								)
							: tree
					)
				);
			}, 0)
		: 0;
	const reached = $derived(saw ? left === saw.minutes - quickest : perfect);
</script>

<LevelFrame
	game="orchard-duel"
	level={number}
	view={phase === 'puzzle' || phase === 'result' ? phase : `${turn}`}
	{message}
>
	{#snippet meters()}
		{#if saw}
			<Meter kind="time" label="Time" value={left} max={saw.minutes} text={`${left} min`} />
			<Meter kind="score" label="Trees" value={won ? total : ends} max={total} />
		{:else}
			<Meter kind="score" label="You" value={mangoes} max={total * MANGOES} text={`${mangoes}`} />
			<Meter
				kind="robot"
				label="Robot"
				value={ends * MANGOES - mangoes}
				max={total * MANGOES}
				text={`${ends * MANGOES - mangoes}`}
			/>
		{/if}
	{/snippet}
	{#snippet scene()}
		<Orchard
			{tree}
			{values}
			path={path.map(({ id }) => id)}
			cut={saw && phase !== 'order' ? search.cut : []}
			at={phase === 'play' ? (saw ? at?.node.id : node.id) : undefined}
			next={saw && phase === 'play' ? coming?.id : undefined}
			guesses={phase === 'order' ? saw?.guesses?.[turn] : undefined}
			{label}
			{student}
			{robot}
			choices={phase === 'play' && !saw ? node.children?.map(({ id }) => id) : []}
			onpick={(id) => pick(node.children!.find((child) => child.id === id)!)}
		/>
	{/snippet}

	{#if phase === 'order' && saw?.guesses}
		<div class="step" role="group" aria-labelledby="step">
			<h2 id="step" tabindex="-1" bind:this={heading}>
				Tree {turn + 1} of {total}: which branch will you search first?
			</h2>
			<div class="options">
				{#each tree.children ?? [] as { id } (id)}
					<button
						type="button"
						class="btn"
						aria-disabled={order.includes(id)}
						onclick={() => !order.includes(id) && choose(id)}
					>
						{id}: about {saw.guesses[turn][id]}
					</button>
				{/each}
			</div>
		</div>
	{:else if phase === 'play' && saw && at && coming}
		<div class="step" role="group" aria-labelledby="step">
			<h2 id="step" tabindex="-1" bind:this={heading}>
				{at.node.id === 'trunk'
					? `At the trunk, you choose. Next is branch ${coming.id}.`
					: `In branch ${at.node.id}, ${at.mine ? 'you choose' : 'the robot chooses'}. Next is ${coming.children ? 'branch ' : ''}${coming.id}.`}
			</h2>
			{#if saw.bounds}
				<dl>
					<div>
						<dt>α, the best for you</dt>
						<dd>{sign(at.alpha)}</dd>
					</div>
					<div>
						<dt>β, the best for the robot</dt>
						<dd>{sign(at.beta)}</dd>
					</div>
				</dl>
			{/if}
			<div class="actions">
				<button type="button" class="btn primary" onclick={look}>
					<Look size={18} aria-hidden="true" /> Check {coming.id}
				</button>
				<button type="button" class="btn" onclick={trim}>
					<Scissors size={18} aria-hidden="true" /> Cut the rest
				</button>
			</div>
		</div>
	{:else if phase === 'play'}
		<div class="step" role="group" aria-labelledby="step">
			<h2 id="step" tabindex="-1" bind:this={heading}>
				Tree {turn + 1} of {total}: {path.length ? 'choose an end' : 'choose a branch'}
			</h2>
			<div class="options">
				{#each node.children ?? [] as child (child.id)}
					<button type="button" class="btn" onclick={() => pick(child)}>
						{child.children ? `Branch ${child.id}` : plenty(child.value ?? 0)}
					</button>
				{/each}
			</div>
		</div>
	{:else if phase === 'shown'}
		<button type="button" class="btn primary" bind:this={main} onclick={next}>
			{turn < total - 1 ? 'Next tree' : 'Finish'}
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
			game="orchard-duel"
			level={number}
			{won}
			puzzles={allRight}
			goal={saw ? 'Waste no time' : 'Make the best move every time'}
			{reached}
			reason={won ? level.why : level.lost}
			lesson={level.lesson}
			onretry={again}
		/>
	{/if}
</LevelFrame>

<style>
	h2,
	dl,
	dd {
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
	.options {
		display: grid;
		grid-auto-columns: minmax(0, 1fr);
		grid-auto-flow: column;
		gap: var(--space-2);
	}
	.actions {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--space-2);
	}
	.options .btn {
		padding-inline: var(--space-1);
		white-space: nowrap;
	}
	.btn {
		justify-content: center;
		min-height: 48px;
	}
	dl {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--space-2);
	}
	dl div {
		display: flex;
		gap: var(--space-2);
		align-items: center;
		justify-content: space-between;
		padding: var(--space-2) var(--space-3);
		border-radius: var(--radius);
		background: var(--surface-muted);
		font-size: var(--text-small);
		line-height: var(--leading-tight);
	}
	dd {
		font-size: var(--text-sub);
		font-weight: 700;
	}
</style>
