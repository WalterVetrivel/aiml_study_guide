<script lang="ts">
	import {
		ListChecks,
		Check,
		ArrowRight,
		RotateCcw,
		CircleCheck,
		CircleX,
		ChevronUp,
		ChevronDown
	} from '@lucide/svelte';
	import type { QuizQuestion } from './types';
	import { grade, type Response } from './grade';

	let { questions }: { questions: QuizQuestion[] } = $props();
	const uid = $props.id();

	let index = $state(0);
	let checked = $state(false);
	let finished = $state(false);
	let results = $state<boolean[]>([]);
	let response = $state<Response>(null);
	let order = $state<number[]>([]);

	const q = $derived(questions[index]);
	const correct = $derived(checked ? grade(q, q.type === 'order' ? order : response) : false);
	const score = $derived(results.filter(Boolean).length);

	function reset() {
		checked = false;
		response = q.type === 'multiple' ? [] : null;
		order = q.type === 'order' ? (q.options ?? []).map((_, i) => i).reverse() : [];
	}

	$effect.pre(() => {
		void index;
		reset();
	});

	function check() {
		checked = true;
		results[index] = grade(q, q.type === 'order' ? order : response);
	}

	function next() {
		if (index < questions.length - 1) index += 1;
		else finished = true;
	}

	function restart() {
		results = [];
		finished = false;
		index = 0;
		reset();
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

	const canCheck = $derived(
		q.type === 'order'
			? true
			: q.type === 'multiple'
				? Array.isArray(response) && response.length > 0
				: response !== null && response !== ''
	);
</script>

<section class="quiz" aria-labelledby="quiz">
	<h2 id="quiz" data-toc-group="revise" data-toc-label="Quiz">
		<ListChecks size={24} aria-hidden="true" /> Quiz
	</h2>

	<div class="card-body">
		{#if finished}
			<div class="summary" role="status">
				<p class="score">You scored {score} out of {questions.length}.</p>
				<p>
					{score === questions.length
						? 'Well done. You have this topic covered.'
						: 'Read the sections for the questions you missed, then try again.'}
				</p>
				<ol class="review">
					{#each questions as item, i (item.id)}
						<li class={results[i] ? 'ok' : 'bad'}>
							{#if results[i]}<CircleCheck size={16} aria-hidden="true" />{:else}<CircleX
									size={16}
									aria-hidden="true"
								/>{/if}
							<span>{item.prompt}</span>
							{#if !results[i] && item.section}<a href={item.section}>Review</a>{/if}
						</li>
					{/each}
				</ol>
				<button type="button" class="btn primary" onclick={restart}>
					<RotateCcw size={18} aria-hidden="true" /> Start again
				</button>
			</div>
		{:else}
			<p class="progress">Question {index + 1} of {questions.length}</p>
			<fieldset disabled={checked}>
				<legend>{q.prompt}</legend>

				{#if q.type === 'single'}
					<div class="options">
						{#each q.options ?? [] as option, i (i)}
							<label class="option" class:right={checked && q.answer === i}>
								<input type="radio" name={`${uid}-${q.id}`} value={i} bind:group={response} />
								<span>{option}</span>
							</label>
						{/each}
					</div>
				{:else if q.type === 'multiple'}
					<p class="hint">Choose all that apply.</p>
					<div class="options">
						{#each q.options ?? [] as option, i (i)}
							<label
								class="option"
								class:right={checked && Array.isArray(q.answer) && q.answer.includes(i)}
							>
								<input
									type="checkbox"
									checked={Array.isArray(response) && response.includes(i)}
									onchange={() => toggleMultiple(i)}
								/>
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
							<li>
								<span>{q.options?.[optionIndex]}</span>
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
								Correct order: {(q.answer as number[]).map((i) => q.options?.[i]).join(', then ')}.
							</p>
						{/if}
						{#if q.type === 'numeric' && !correct}
							<p>The answer is {q.answer}.</p>
						{/if}
						{#if q.section}<p><a href={q.section}>Read the section again</a></p>{/if}
					</div>
				{/if}
			</div>

			<div class="actions">
				{#if !checked}
					<button type="button" class="btn primary" onclick={check} disabled={!canCheck}>
						<Check size={18} aria-hidden="true" /> Check answer
					</button>
				{:else}
					<button type="button" class="btn primary" onclick={next}>
						<ArrowRight size={18} aria-hidden="true" />
						{index < questions.length - 1 ? 'Next question' : 'See my score'}
					</button>
				{/if}
				<button type="button" class="btn" onclick={restart}>
					<RotateCcw size={18} aria-hidden="true" /> Start again
				</button>
			</div>
		{/if}
	</div>
</section>

<style>
	.quiz {
		margin-top: var(--space-6);
		border: var(--border);
		background: var(--surface);
		box-shadow: var(--shadow-card);
	}

	h2 {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		margin: 0;
		padding: var(--space-3) var(--space-4);
		border: 0;
		border-bottom: var(--border);
		background: var(--unit-4);
		color: var(--on-block);
	}

	.card-body {
		padding: var(--space-4) var(--space-5) var(--space-5);
		display: grid;
		gap: var(--space-4);
	}

	.progress {
		font-size: var(--text-small);
		font-weight: 700;
		color: var(--ink-muted);
	}

	fieldset {
		border: 0;
		margin: 0;
		padding: 0;
		min-width: 0;
	}

	legend {
		font-size: var(--text-sub);
		font-weight: 700;
		margin-bottom: var(--space-3);
		padding: 0;
	}

	.hint {
		font-size: var(--text-small);
		color: var(--ink-muted);
		margin-bottom: var(--space-2);
	}

	.options {
		display: grid;
		gap: var(--space-2);
	}

	.option {
		display: flex;
		gap: var(--space-3);
		align-items: flex-start;
		padding: var(--space-2) var(--space-3);
		border: var(--border-small);
		background: var(--paper);
		cursor: pointer;
	}

	.option:has(input:checked) {
		border-width: var(--border-thick);
		background: var(--surface-muted);
	}

	.option.right {
		outline: 3px solid var(--correct);
		outline-offset: 2px;
	}

	input[type='radio'],
	input[type='checkbox'] {
		width: 20px;
		height: 20px;
		margin-top: 2px;
		accent-color: var(--ink);
		flex: none;
	}

	.numeric {
		display: grid;
		gap: var(--space-1);
		max-width: 16rem;
		font-weight: 600;
	}

	.numeric input {
		min-height: 44px;
		padding: var(--space-2);
		border: var(--border);
		background: var(--paper);
		color: var(--ink);
		font: inherit;
	}

	.order {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: var(--space-2);
		counter-reset: pos;
	}

	.order li {
		counter-increment: pos;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-3);
		padding: var(--space-1) var(--space-1) var(--space-1) var(--space-3);
		border: var(--border-small);
		background: var(--paper);
	}

	.order li::before {
		content: counter(pos);
		font-weight: 900;
		margin-right: var(--space-2);
	}

	.order li > span:first-of-type {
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
		border-width: var(--border-thin);
	}

	.result {
		padding: var(--space-3) var(--space-4);
		border: var(--border);
		display: grid;
		gap: var(--space-2);
	}

	.verdict {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		font-weight: 800;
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
	}

	.summary {
		display: grid;
		gap: var(--space-3);
		justify-items: start;
	}

	.score {
		font-size: var(--text-section);
		font-weight: 900;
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
		gap: var(--space-2);
		align-items: baseline;
	}

	.review .ok :global(svg) {
		color: var(--correct);
	}

	.review .bad :global(svg) {
		color: var(--incorrect);
	}
</style>
