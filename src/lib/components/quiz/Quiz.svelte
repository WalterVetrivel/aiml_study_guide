<script lang="ts">
	import { readSaved, writeSaved } from '#lib/stores/saved';
	import { session } from '#lib/stores/session.svelte';
	import { tick, type Snippet } from 'svelte';
	import { flip } from 'svelte/animate';
	import {
		ListChecks,
		Check,
		X,
		ArrowRight,
		RotateCcw,
		CircleCheck,
		CircleX,
		ChevronUp,
		ChevronDown,
		History,
		LogIn,
		Trophy,
		Settings2
	} from '@lucide/svelte';
	import type { QuizQuestion } from './types';
	import { grade, type Response } from './grade';
	import { page } from '$app/state';
	import { topicPath, topics } from '#lib/data/nav';
	import { attemptDate, attempts, best, type Attempt } from '#lib/stores/attempts.svelte';
	import { isClear, toClear } from '#lib/data/achievements';
	import { study } from '#lib/stores/study.svelte';
	import { settings } from '#lib/stores/settings.svelte';
	import { href } from '#lib/paths';
	import Mascot from '#lib/components/mascot/Mascot.svelte';
	import type { Moves } from '#lib/components/mascot/moves';
	import type { RobotMood } from '#lib/games/types';
	import ScoreDial from './ScoreDial.svelte';
	import { slidePanes } from './slidePanes';

	interface Props {
		questions: QuizQuestion[];
		title?: string;
		/** What to say when every answer is right */
		praise?: string;
		/** Given by the master quiz. Section links then open in a new tab, so that the quiz is not lost. */
		onnew?: () => void;
		/** What to save the score as. On a topic page, it is the topic. */
		saveAs?: Pick<Attempt, 'quiz' | 'units'>;
		/** More about the score, after the last question */
		details?: Snippet<[boolean[]]>;
	}

	let {
		questions,
		title = 'Quick quiz',
		praise = 'Well done. You have this topic covered.',
		onnew,
		saveAs,
		details
	}: Props = $props();
	const uid = $props.id();

	const topicId = topics.find((topic) => topicPath(topic) === page.route.id)?.id;
	const past = $derived(topicId ? attempts.of(topicId) : []);
	const top = $derived(best(past));

	let index = $state(0);
	let checked = $state(false);
	let finished = $state(false);
	let nudged = $state(readSaved('nudged') === true);
	let results = $state<boolean[]>([]);
	let response = $state<Response>(null);
	let order = $state<number[]>([]);
	/** 1 when the next question comes in from the right, -1 when the quiz goes back to the start */
	let direction = 1;

	const q = $derived(questions[index]);
	const correct = $derived(checked ? grade(q, q.type === 'order' ? order : response) : false);
	const score = $derived(results.filter(Boolean).length);

	/** The mascot watches from the corner */
	let mascot: Moves | undefined = $state();
	const mood = $derived.by((): RobotMood => {
		if (finished) return score >= questions.length / 2 ? 'cheer' : 'ready';
		if (checked) return correct ? 'cheer' : 'sad';
		return 'ready';
	});

	function reset() {
		checked = false;
		response = q.type === 'multiple' ? [] : null;
		order = q.type === 'order' ? (q.options ?? []).map((_, i) => i).reverse() : [];
	}

	$effect.pre(() => {
		void index;
		reset();
	});

	let stage: HTMLElement | undefined = $state();
	let actions: HTMLElement | undefined = $state();
	let legend: HTMLElement | undefined = $state();
	let summary: HTMLElement | undefined = $state();
	const panes = slidePanes(() => stage);

	async function check() {
		const before = panes.height();
		checked = true;
		results[index] = grade(q, q.type === 'order' ? order : response);
		// The button that was pressed is gone, so keep the keyboard in the quiz
		await tick();
		panes.resize(before);
		if (results[index]) void mascot?.jump(3);
		else void mascot?.sink();
		actions?.querySelector('button')?.focus({ preventScroll: true });
	}

	/** Right answers and questions for each topic */
	function parts() {
		const found: NonNullable<Attempt['parts']> = {};
		questions.forEach(({ topic }, i) => {
			if (!topic) return;
			const [right, all] = found[topic] ?? [0, 0];
			found[topic] = [right + Number(results[i]), all + 1];
		});
		return found;
	}

	async function next() {
		direction = 1;
		const leaving = panes.leave();
		if (index < questions.length - 1) index += 1;
		else {
			finished = true;
			const as = saveAs ?? (topicId ? { quiz: topicId } : undefined);
			if (mood === 'cheer') void mascot?.jump(3);
			if (as)
				attempts.add({ ...as, ...(saveAs && { parts: parts() }), score, total: questions.length });
		}
		await arrive(leaving);
	}

	/** Slides the new question or the score in, and moves the keyboard to it */
	async function arrive(leaving: ReturnType<typeof panes.leave>) {
		await tick();
		panes.enter(leaving, direction);
		(finished ? summary : legend)?.focus({ preventScroll: true });
		// On a phone, the top of a long question can be above the window
		if (stage && stage.getBoundingClientRect().top < 0) stage.scrollIntoView({ block: 'start' });
	}

	async function restart() {
		direction = -1;
		const leaving = panes.leave();
		results = [];
		finished = false;
		index = 0;
		reset();
		await arrive(leaving);
	}

	function toggleMultiple(i: number) {
		const current = Array.isArray(response) ? response : [];
		response = current.includes(i) ? current.filter((x) => x !== i) : [...current, i];
	}

	function move(pos: number, dir: -1 | 1) {
		const target = pos + dir;
		if (target < 0 || target >= order.length) return;
		const copy = [...order];
		[copy[pos], copy[target]] = [copy[target], copy[pos]];
		order = copy;
	}

	/** The mark on an option after checking: a tick for a right one, a cross for a wrong choice */
	function markOf(i: number): 'right' | 'wrong' | '' {
		if (!checked) return '';
		const right = Array.isArray(q.answer) ? q.answer.includes(i) : q.answer === i;
		const chosen = Array.isArray(response) ? response.includes(i) : response === i;
		return right ? 'right' : chosen ? 'wrong' : '';
	}

	const canCheck = $derived(
		q.type === 'order'
			? true
			: q.type === 'multiple'
				? Array.isArray(response) && response.length > 0
				: response !== null && response !== ''
	);
</script>

<section class="quiz" aria-labelledby="quiz">
	<h2 id="quiz" data-toc-group="revise" data-toc-label="Quick quiz">
		<ListChecks size={24} aria-hidden="true" />
		{title}
	</h2>

	{#if topicId && study.cleared.has(topicId)}
		<p class="past cleared">
			<CircleCheck size={18} aria-hidden="true" /> You have cleared this topic.
		</p>
	{:else if topicId}
		<p class="past">
			<Trophy size={18} aria-hidden="true" />
			Get {toClear(questions.length)} of {questions.length} answers right to clear this topic.
		</p>
	{/if}

	{#if topicId && session.enabled && !session.user}
		<p class="past">
			<LogIn size={18} aria-hidden="true" />
			<span>
				<button type="button" class="signin" onclick={() => session.open()}>Sign in</button> to track
				your progress and keep it on all your devices.
			</span>
		</p>
	{/if}

	{#if past.length && top}
		<p class="past">
			<History size={18} aria-hidden="true" />
			<span>
				Last score: {past[0].score} out of {past[0].total}, on {attemptDate(past[0])}.
				{#if past.length > 1}Best of {past.length} attempts: {top.score} out of {top.total}.{/if}
			</span>
		</p>
	{/if}

	<div class="window">
		<p class="bar">
			{finished ? 'Your score' : `Question ${index + 1} of ${questions.length}`}
		</p>
		<div class="steps" aria-hidden="true">
			{#each questions as item, i (item.id)}
				<span
					class:ok={results[i] === true}
					class:bad={results[i] === false}
					class:now={!finished && i === index && !checked}
				></span>
			{/each}
		</div>
		<div class="stage" bind:this={stage}>
			<div class="body">
				{#if finished}
					<div class="summary" role="status" tabindex="-1" bind:this={summary}>
						<div class="total">
							<ScoreDial {score} total={questions.length} />
							<div>
								<p class="score">You scored {score} out of {questions.length}.</p>
								<p>
									{score === questions.length
										? praise
										: 'Read the sections for the questions you missed, then try again.'}
								</p>
							</div>
						</div>
						{#if topicId}
							<p class={['goal', { reached: isClear(score, questions.length) }]}>
								<Trophy size={20} aria-hidden="true" />
								{#if isClear(score, questions.length)}
									Topic cleared. It now counts in <a href={href('/progress')}>your progress</a>.
								{:else if study.cleared.has(topicId)}
									This topic stays cleared from your earlier attempt.
								{:else}
									{toClear(questions.length) - score} more right {toClear(questions.length) -
										score ===
									1
										? 'answer'
										: 'answers'} would clear this topic.
								{/if}
							</p>
						{/if}
						{#if session.enabled && !session.user && !nudged}
							<div class="keep">
								<p>Sign in to keep this score on all your devices.</p>
								<button type="button" class="btn" onclick={() => session.open()}>Sign in</button>
								<button
									type="button"
									class="btn quiet"
									onclick={() => {
										nudged = true;
										writeSaved('nudged', true);
									}}
								>
									Don’t ask again
								</button>
							</div>
						{/if}
						{@render details?.(results)}
						<ol class="review">
							{#each questions as item, i (item.id)}
								<li class={results[i] ? 'ok' : 'bad'}>
									{#if results[i]}<CircleCheck size={16} aria-hidden="true" />{:else}<CircleX
											size={16}
											aria-hidden="true"
										/>{/if}
									<span>{item.prompt}</span>
									{#if !results[i] && item.section}<a
											href={item.section}
											target={onnew && '_blank'}
											rel={onnew && 'noopener'}
										>
											Review<span class="visually-hidden">
												: {item.prompt}{onnew ? ' (opens in a new tab)' : ''}
											</span>
										</a>{/if}
								</li>
							{/each}
						</ol>
						<div class="actions">
							{#if onnew}
								<button type="button" class="btn primary" onclick={onnew}>
									<Settings2 size={18} aria-hidden="true" /> Make a new quiz
								</button>
							{/if}
							<button type="button" class="btn" class:primary={!onnew} onclick={restart}>
								<RotateCcw size={18} aria-hidden="true" /> Start again
							</button>
						</div>
					</div>
				{:else}
					<fieldset disabled={checked}>
						<legend tabindex="-1" bind:this={legend}>{q.prompt}</legend>

						{#if q.type === 'single'}
							<div class="options">
								{#each q.options ?? [] as option, i (i)}
									<label class="option {markOf(i)}">
										<input type="radio" name={`${uid}-${q.id}`} value={i} bind:group={response} />
										{@render badge(markOf(i))}
										<span>{option}</span>
									</label>
								{/each}
							</div>
						{:else if q.type === 'multiple'}
							<p class="hint">Choose all that apply.</p>
							<div class="options">
								{#each q.options ?? [] as option, i (i)}
									{@const chosen = Array.isArray(response) && response.includes(i)}
									<label class="option {markOf(i)}">
										<input type="checkbox" checked={chosen} onchange={() => toggleMultiple(i)} />
										{@render badge(markOf(i) || (chosen ? 'chosen' : ''))}
										<span>{option}</span>
									</label>
								{/each}
							</div>
						{:else if q.type === 'numeric'}
							<label class="numeric">
								<span>Your answer</span>
								<input type="text" inputmode="decimal" bind:value={response} autocomplete="off" />
							</label>
						{:else if q.type === 'order'}
							<p class="hint">Use the arrows to put the steps in order, first at the top.</p>
							<ol class="order">
								{#each order as optionIndex, pos (optionIndex)}
									{@const mark = checked
										? (q.answer as number[])[pos] === optionIndex
											? 'right'
											: 'wrong'
										: ''}
									<li class={mark} animate:flip={{ duration: settings.reduceMotion ? 0 : 260 }}>
										<span class="badge" aria-hidden="true"></span>
										<span class="step">{q.options?.[optionIndex]}</span>
										<span class="moves">
											<button
												type="button"
												class="btn icon-only quiet"
												aria-label={`Move "${q.options?.[optionIndex]}" up`}
												disabled={pos === 0 || checked}
												onclick={() => move(pos, -1)}
											>
												<ChevronUp size={16} aria-hidden="true" />
											</button>
											<button
												type="button"
												class="btn icon-only quiet"
												aria-label={`Move "${q.options?.[optionIndex]}" down`}
												disabled={pos === order.length - 1 || checked}
												onclick={() => move(pos, 1)}
											>
												<ChevronDown size={16} aria-hidden="true" />
											</button>
										</span>
									</li>
								{/each}
							</ol>
						{/if}
					</fieldset>

					<div class="feedback" role="status" aria-live="polite">
						{#if checked}
							<div class={correct ? 'result ok' : 'result bad'}>
								<p class="verdict">
									{#if correct}<CircleCheck size={20} aria-hidden="true" /> Correct{:else}<CircleX
											size={20}
											aria-hidden="true"
										/> Not quite{/if}
								</p>
								<p>{q.explanation}</p>
								{#if q.type === 'order' && !correct}
									<p>
										Correct order: {(q.answer as number[])
											.map((i) => q.options?.[i])
											.join(', then ')}.
									</p>
								{/if}
								{#if q.type === 'numeric' && !correct}
									<p>The answer is {q.answer}.</p>
								{/if}
								{#if q.section}<p>
										<a href={q.section} target={onnew && '_blank'} rel={onnew && 'noopener'}>
											Read the section again{#if onnew}<span class="visually-hidden">
													(opens in a new tab)
												</span>{/if}
										</a>
									</p>{/if}
							</div>
						{/if}
					</div>

					<div class="actions" bind:this={actions}>
						{#if !checked}
							<button type="button" class="btn primary" onclick={check} disabled={!canCheck}>
								<Check size={18} aria-hidden="true" /> Check answer
							</button>
						{:else}
							<button type="button" class="btn primary" onclick={next}>
								{index < questions.length - 1 ? 'Next question' : 'See my score'}
								<ArrowRight size={18} aria-hidden="true" />
							</button>
						{/if}
						{#if onnew}
							<button type="button" class="btn" onclick={onnew}>
								<Settings2 size={18} aria-hidden="true" /> Leave this quiz
							</button>
						{:else}
							<button type="button" class="btn" onclick={restart}>
								<RotateCcw size={18} aria-hidden="true" /> Start again
							</button>
						{/if}
					</div>
				{/if}
			</div>
		</div>
		<div class="mascot-corner"><Mascot {mood} bind:this={mascot} /></div>
	</div>
</section>

<!-- The letter comes from CSS, and screen readers skip it: they read the real input -->
{#snippet badge(state: 'right' | 'wrong' | 'chosen' | '')}
	<span class="badge" class:letter={!state} aria-hidden="true">
		{#if state === 'wrong'}<X size={18} strokeWidth={3} />{:else if state}<Check
				size={18}
				strokeWidth={3}
			/>{/if}
	</span>
{/snippet}

<style>
	.quiz {
		margin-top: var(--space-7);
	}

	h2 {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		margin: 0 0 var(--space-4);
	}

	h2 :global(svg) {
		color: var(--second-ink);
	}

	.past {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		margin-bottom: var(--space-3);
		color: var(--ink-muted);
	}

	.past :global(svg) {
		flex: none;
	}

	.cleared :global(svg) {
		color: var(--correct);
	}

	.goal {
		padding: var(--space-3) var(--space-4);
		border-radius: var(--radius);
		background: var(--note);
	}

	.goal.reached {
		background: var(--correct-tint);
	}

	.goal :global(svg) {
		margin-right: var(--space-1);
		vertical-align: -4px;
	}

	.window {
		position: relative;
		overflow: hidden;
		border: var(--border-card);
		border-radius: var(--radius);
		background: var(--surface);
	}

	/* Outside the part that slides, so he stays when the question changes */
	.mascot-corner {
		--mascot: 72px;
		position: absolute;
		right: 18px;
		bottom: 14px;
		pointer-events: none;
	}

	.bar {
		padding: 14px 22px 10px;
		font-weight: 600;
	}

	.steps {
		display: flex;
		gap: clamp(1px, 0.3vw, 4px);
		padding: 0 22px;
	}

	.steps span {
		flex: 1;
		height: 6px;
		border-radius: var(--radius);
		background: var(--line);
		transition:
			background-color var(--dur-step) var(--ease),
			transform var(--dur-play) var(--spring);
	}

	.steps .now {
		background: var(--second-ink);
		transform: scaleY(calc(1 + 0.35 * var(--move)));
	}

	.steps .ok {
		background: var(--correct);
	}

	.steps .bad {
		background: var(--incorrect);
	}

	/* The old question leaves over the new one, so the card shows only what is inside it */
	.stage {
		position: relative;
		overflow: hidden;
		scroll-margin-top: calc(var(--topbar-height) + 72px);
	}

	.stage > :global(.leaving) {
		position: absolute;
		inset: 0 0 auto;
	}

	.body {
		grid-template-columns: minmax(0, 1fr);
		padding: 20px 22px 22px;
		display: grid;
		gap: var(--space-4);
	}

	fieldset {
		border: 0;
		margin: 0;
		padding: 0;
		min-width: 0;
	}

	legend {
		font-size: var(--text-sub);
		font-weight: 600;
		margin-bottom: var(--space-4);
		padding: 0;
	}

	.hint {
		font-size: var(--text-small);
		color: var(--ink-muted);
		margin-bottom: var(--space-3);
	}

	.options {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 10px;
		counter-reset: option;
	}

	.option,
	.order li {
		display: flex;
		align-items: center;
		gap: 14px;
		min-height: 54px;
		padding: var(--space-2) var(--space-4) var(--space-2) 9px;
		border: var(--border-control);
		border-radius: var(--radius);
		background: var(--button);
		box-shadow: var(--shadow-soft);
	}

	.option {
		position: relative;
		counter-increment: option;
		cursor: pointer;
		transition:
			background-color var(--dur-hover) var(--ease),
			border-color var(--dur-hover) var(--ease),
			box-shadow var(--dur-hover) var(--ease),
			transform var(--dur-hover) var(--ease);
	}

	/* The real input covers the whole card, so it takes clicks, taps and keys */
	.option input {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		margin: 0;
		opacity: 0;
		cursor: inherit;
	}

	.badge {
		display: grid;
		place-items: center;
		flex: none;
		width: 36px;
		height: 36px;
		border-radius: var(--radius);
		background: var(--second-tint);
		color: var(--ink);
		font-weight: 600;
	}

	.letter::before {
		content: counter(option, upper-alpha);
		content: counter(option, upper-alpha) / '';
	}

	fieldset:enabled .option:hover {
		border-color: var(--line-second);
		box-shadow: var(--shadow-lift);
		transform: translateX(calc(5px * var(--move)));
	}

	fieldset:enabled .option:active {
		transform: scale(calc(1 - 0.01 * var(--move)));
	}

	.badge {
		transition: transform var(--dur-play) var(--spring);
	}

	.option:hover .badge {
		transform: rotate(calc(-7deg * var(--move))) scale(calc(1 + 0.06 * var(--move)));
	}

	.option:has(input:checked) .badge {
		animation: pop var(--dur-play) var(--spring);
	}

	fieldset:disabled .option .badge {
		transform: none;
	}

	fieldset:disabled .right {
		animation: hop 500ms var(--ease);
	}

	fieldset:disabled .wrong {
		animation: shake var(--dur-play) var(--ease);
	}

	@keyframes pop {
		from {
			transform: scale(calc(1 - 0.3 * var(--move)));
		}
	}

	@keyframes hop {
		35% {
			transform: translateY(calc(-6px * var(--move)));
		}
		70% {
			transform: translateY(calc(1px * var(--move)));
		}
	}

	@keyframes shake {
		20%,
		60% {
			transform: translateX(calc(-5px * var(--move)));
		}
		40%,
		80% {
			transform: translateX(calc(5px * var(--move)));
		}
	}

	.option:has(input:checked),
	fieldset:enabled .option:has(input:checked) {
		border-color: var(--line-second);
		background: var(--second-tint);
		box-shadow: inset 0 0 0 1px var(--line-second);
	}

	.option:has(input:checked) .badge {
		background: var(--second-strong);
		color: var(--on-strong);
	}

	.option:has(input:focus-visible) {
		outline: 3px solid var(--second-ink);
		outline-offset: 2px;
	}

	fieldset:disabled .option {
		background: var(--surface);
		box-shadow: none;
		cursor: default;
		transform: none;
	}

	fieldset:disabled .right {
		border-color: var(--line-correct);
		background: var(--correct-tint);
		box-shadow: inset 0 0 0 1px var(--line-correct);
	}

	fieldset:disabled .right .badge {
		background: var(--correct);
		color: var(--on-strong);
	}

	fieldset:disabled .wrong {
		border-color: var(--line-incorrect);
		background: var(--incorrect-tint);
		box-shadow: inset 0 0 0 1px var(--line-incorrect);
	}

	fieldset:disabled .wrong .badge {
		background: var(--incorrect);
		color: var(--surface);
	}

	@media (forced-colors: active) {
		.option:has(input:checked) {
			outline: 2px solid Highlight;
		}
	}

	.numeric {
		display: grid;
		gap: var(--space-1);
		max-width: 16rem;
		font-weight: 500;
	}

	.numeric input {
		min-height: 48px;
		padding: var(--space-2) var(--space-3);
		border: var(--border-control);
		border-radius: var(--radius);
		background: var(--surface);
		color: var(--ink);
		font: inherit;
	}

	.order {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: 10px;
		counter-reset: position;
	}

	.order li {
		counter-increment: position;
		padding-right: 10px;
	}

	.order .badge::before {
		content: counter(position);
	}

	.step {
		flex: 1;
	}

	.moves {
		display: flex;
		gap: var(--space-1);
	}

	.moves .btn {
		min-height: 36px;
		min-width: 36px;
		padding: var(--space-1);
	}

	.result {
		padding: var(--space-3) var(--space-4);
		border-radius: var(--radius);
		background: var(--correct-tint);
		animation: pop-in 300ms var(--ease);
		display: grid;
		gap: var(--space-2);
	}

	.result.bad {
		background: var(--incorrect-tint);
	}

	.verdict :global(svg) {
		animation: pop 500ms var(--spring);
	}

	.verdict {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		font-weight: 600;
	}

	.ok .verdict {
		color: var(--correct);
	}

	.bad .verdict {
		color: var(--incorrect);
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-3);
		align-content: flex-end;
		min-height: 58px;
		align-items: flex-end;
		padding-right: 92px;
	}

	.summary {
		display: grid;
		gap: var(--space-4);
		justify-items: stretch;
	}

	legend:focus:not(:focus-visible),
	.summary:focus:not(:focus-visible) {
		outline: none;
	}

	.total {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-5);
	}

	.score {
		font-size: var(--text-section);
		font-weight: 600;
	}

	.review {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: var(--space-2);
	}

	.review li {
		display: flex;
		gap: var(--space-3);
		align-items: baseline;
		margin: 0 calc(-1 * var(--space-2));
		padding: var(--space-1) var(--space-2);
		border-radius: var(--radius);
		transition: background-color var(--dur-hover) var(--ease);
	}

	.review li:hover {
		background: var(--surface-muted);
	}

	.review :global(svg) {
		flex: none;
		translate: 0 2px;
	}

	.review .ok :global(svg) {
		color: var(--correct);
	}

	.review .bad :global(svg) {
		color: var(--incorrect);
	}
	.keep {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2);
		padding: var(--space-3);
		border-radius: var(--radius);
		background: var(--second-tint);
	}
	.signin {
		padding: 0;
		border: 0;
		background: none;
		color: var(--second-ink);
		font: inherit;
		font-weight: 600;
		text-decoration: underline;
		text-underline-offset: 3px;
		cursor: pointer;
	}
	.keep p {
		flex: 1 1 14em;
		font-weight: 500;
	}
</style>
