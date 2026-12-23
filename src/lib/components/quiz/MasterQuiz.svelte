<script lang="ts">
	/** Choose units and a number of questions, and take a quiz from the topic quizzes */
	import { tick } from 'svelte';
	import { page } from '$app/state';
	import { afterNavigate } from '$app/navigation';
	import { Play } from '@lucide/svelte';
	import { units } from '#lib/data/nav';
	import { loadBank, type BankQuestion } from './bank';
	import { pickQuestions, QUIZ_LENGTHS, share } from './pick';
	import Quiz from './Quiz.svelte';

	/** How many questions each unit has, in unit order */
	let { counts }: { counts: number[] } = $props();

	let chosen = $state(units.map((unit) => unit.number));
	let total = $state<number>(20);
	let questions = $state.raw<BankQuestion[]>([]);
	let view = $state<'choose' | 'loading' | 'failed' | 'quiz'>('choose');
	let box: HTMLElement | undefined = $state();

	const picked = $derived([...chosen].sort((a, b) => a - b));
	const everyUnit = $derived(chosen.length === units.length);
	const shares = $derived(share(picked, total));
	const summary = $derived(
		!picked.length
			? 'Choose at least one unit.'
			: picked.length === 1
				? `${total} questions from Unit ${picked[0]}.`
				: `${total} questions: ${shares
						.map(({ unit, count }) => `${count} from Unit ${unit}`)
						.join(', ')
						.replace(/, ([^,]*)$/, ' and $1')}.`
	);

	// A unit page links here with its own unit chosen, as /quiz?unit=3
	afterNavigate(() => {
		const unit = Number(page.url.searchParams.get('unit'));
		if (units.some((u) => u.number === unit)) chosen = [unit];
	});

	async function start(event: SubmitEvent) {
		event.preventDefault();
		if (!picked.length) return;
		view = 'loading';
		try {
			questions = pickQuestions(await loadBank(picked), total);
			view = 'quiz';
			await showTop();
		} catch {
			// A file of questions did not arrive, for example without a connection
			view = 'failed';
		}
	}

	async function choose() {
		view = 'choose';
		await showTop();
	}

	async function showTop() {
		await tick();
		box?.focus({ preventScroll: true });
		box?.scrollIntoView({ block: 'start' });
	}

	const unitScores = (results: boolean[]) =>
		shares.map(({ unit, count }) => ({
			unit,
			count,
			right: questions.filter((q, i) => q.unit === unit && results[i]).length
		}));
</script>

<div class="master" tabindex="-1" bind:this={box}>
	{#if view === 'quiz'}
		{#key questions}
			<Quiz
				{questions}
				title="Your quiz"
				praise="Well done. Every answer is right."
				onnew={choose}
				details={scores}
			/>
		{/key}
	{:else}
		<form class="card" onsubmit={start}>
			<fieldset>
				<legend>Units</legend>
				<div class="units">
					{#each units as unit, i (unit.id)}
						<label class="choice {unit.accent}">
							<input type="checkbox" value={unit.number} bind:group={chosen} />
							<span class="mark" aria-hidden="true">{unit.number}</span>
							<span class="text">
								<span class="name">Unit {unit.number}: {unit.short}</span>
								<span class="count">{counts[i]} questions</span>
							</span>
						</label>
					{/each}
				</div>
				<button
					type="button"
					class="btn"
					onclick={() => (chosen = everyUnit ? [] : units.map((unit) => unit.number))}
				>
					{everyUnit ? 'Clear all units' : 'Choose all units'}
				</button>
			</fieldset>

			<fieldset>
				<legend>Number of questions</legend>
				<div class="lengths">
					{#each QUIZ_LENGTHS as length (length)}
						<label class="choice length">
							<input type="radio" name="length" value={length} bind:group={total} />
							{length}
						</label>
					{/each}
				</div>
			</fieldset>

			<p role="status">
				{view === 'failed'
					? 'The questions did not load. Check your connection and try again.'
					: summary}
			</p>
			<button type="submit" class="btn primary" disabled={!picked.length || view === 'loading'}>
				<Play size={18} aria-hidden="true" />
				{view === 'loading' ? 'Loading the questions' : 'Start the quiz'}
			</button>
		</form>
	{/if}
</div>

{#snippet scores(results: boolean[])}
	{#if picked.length > 1}
		<table>
			<caption>Score for each unit</caption>
			<tbody>
				{#each unitScores(results) as { unit, count, right } (unit)}
					<tr>
						<th scope="row">Unit {unit}</th>
						<td>{right} out of {count}</td>
						<td class="bar"><progress value={right} max={count} aria-hidden="true"></progress></td>
					</tr>
				{/each}
			</tbody>
		</table>
	{/if}
{/snippet}

<style>
	.master {
		scroll-margin-top: calc(var(--topbar-height) + var(--space-4));
	}

	.master:focus {
		outline: none;
	}

	.master :global(.quiz) {
		margin-top: 0;
	}

	form {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-5);
		justify-items: start;
		padding: var(--space-5);
	}

	fieldset {
		display: grid;
		gap: var(--space-3);
		justify-items: start;
		width: 100%;
		min-width: 0;
		margin: 0;
		padding: 0;
		border: 0;
	}

	legend {
		margin-bottom: var(--space-3);
		padding: 0;
		font-size: var(--text-sub);
		font-weight: 600;
	}

	.units {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
		gap: var(--space-3);
		width: 100%;
	}

	.choice {
		position: relative;
		display: flex;
		align-items: center;
		gap: var(--space-3);
		min-height: 58px;
		padding: var(--space-2) var(--space-3);
		border: var(--border-control);
		border-radius: var(--radius);
		background: var(--button);
		box-shadow: var(--shadow-button);
		cursor: pointer;
	}

	.choice:hover {
		background: var(--button-hover);
	}

	/* The real input covers the whole card, so it takes clicks, taps and keys */
	.choice input {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		margin: 0;
		opacity: 0;
		cursor: inherit;
	}

	.choice:has(input:checked) {
		border-color: var(--accent-ink);
		background: var(--accent);
		box-shadow: inset 0 0 0 1px var(--accent-ink);
	}

	.choice:has(input:focus-visible) {
		outline: 3px solid var(--second-ink);
		outline-offset: 2px;
	}

	.mark {
		display: grid;
		flex: none;
		place-items: center;
		width: 36px;
		height: 36px;
		border-radius: var(--radius);
		background: var(--accent);
		font-weight: 600;
	}

	.choice:has(input:checked) .mark {
		background: var(--accent-strong);
		color: var(--on-strong);
	}

	.text {
		display: grid;
		line-height: 1.35;
	}

	.name {
		font-weight: 600;
	}

	.count {
		font-size: var(--text-small);
	}

	.lengths {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}

	.length {
		justify-content: center;
		min-width: 56px;
		min-height: 48px;
		font-weight: 600;
	}

	@media (forced-colors: active) {
		.choice:has(input:checked) {
			outline: 2px solid Highlight;
		}
	}

	table {
		width: auto;
	}

	caption {
		padding-bottom: var(--space-1);
		font-weight: 600;
		text-align: left;
	}

	th,
	td {
		padding: var(--space-1) var(--space-4) var(--space-1) 0;
		font-weight: 400;
		text-align: left;
		white-space: nowrap;
	}

	progress {
		width: min(26vw, 220px);
		height: 10px;
		accent-color: var(--second-ink);
	}
</style>
