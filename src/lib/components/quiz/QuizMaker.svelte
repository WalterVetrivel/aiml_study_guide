<script lang="ts">
	/**
	 * Makes a quiz from the topic quizzes. With `unit`, it is the quiz of that unit.
	 * Without it, the reader chooses the units.
	 */
	import { tick } from 'svelte';
	import { Check, CheckCheck, Play, X } from '@lucide/svelte';
	import { units } from '#lib/data/nav';
	import { loadBank, type BankQuestion } from './bank';
	import { CUSTOM_LENGTHS, pickQuestions, share, UNIT_LENGTHS } from './pick';
	import OptionGroup from '#lib/components/ui/OptionGroup.svelte';
	import Quiz from './Quiz.svelte';

	/** How many questions each unit has, in unit order */
	let { counts, unit: only }: { counts: number[]; unit?: number } = $props();

	const lengths = $derived<readonly number[]>(only ? UNIT_LENGTHS : CUSTOM_LENGTHS);
	let chosen = $state(units.map((unit) => unit.number));
	let wanted = $state<number>(20);
	let questions = $state.raw<BankQuestion[]>([]);
	let view = $state<'choose' | 'loading' | 'failed' | 'quiz'>('choose');
	let box: HTMLElement | undefined = $state();

	const picked = $derived(only ? [only] : [...chosen].sort((a, b) => a - b));
	const everyUnit = $derived(chosen.length === units.length);
	const fits = (length: number) =>
		!picked.length || share(picked, length).every(({ unit, count }) => count <= counts[unit - 1]);
	/** One unit may not have enough questions for the longest quiz */
	const total = $derived(lengths.findLast((n) => n <= wanted && fits(n)) ?? lengths[0]);
	const tooLong = $derived(lengths.find((n) => !fits(n)));
	const shares = $derived(share(picked, total));
	const summary = $derived(
		!picked.length
			? 'Choose at least one unit.'
			: picked.length === 1
				? `${total} questions from Unit ${picked[0]}.${
						tooLong ? ` For ${tooLong} questions, choose another unit too.` : ''
					}`
				: `${total} questions: ${shares
						.map(({ unit, count }) => `${count} from Unit ${unit}`)
						.join(', ')
						.replace(/, ([^,]*)$/, ' and $1')}.`
	);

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

<div class="maker" tabindex="-1" bind:this={box}>
	{#if view === 'quiz'}
		{#key questions}
			<Quiz
				{questions}
				title={only ? `Unit ${only} quiz` : 'Your quiz'}
				saveAs={only ? { quiz: `unit-${only}` } : { quiz: 'custom', units: picked }}
				praise="Well done. Every answer is right."
				onnew={choose}
				details={scores}
			/>
		{/key}
	{:else}
		<form class="card" onsubmit={start}>
			{#if !only}<fieldset>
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
								<span class="tick" aria-hidden="true"><Check size={16} strokeWidth={3} /></span>
							</label>
						{/each}
					</div>
					<button
						type="button"
						class="btn"
						onclick={() => (chosen = everyUnit ? [] : units.map((unit) => unit.number))}
					>
						{#if everyUnit}<X size={18} aria-hidden="true" />{:else}<CheckCheck
								size={18}
								aria-hidden="true"
							/>{/if}
						{everyUnit ? 'Clear all units' : 'Choose all units'}
					</button>
				</fieldset>{/if}

			<div class="lengths">
				<p class="legend" aria-hidden="true">Number of questions</p>
				<OptionGroup
					legend="Number of questions"
					large
					options={lengths.map((n) => ({ value: n, label: String(n), disabled: !fits(n) }))}
					value={total}
					onchange={(length: number) => (wanted = length)}
				/>
			</div>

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
	.maker {
		scroll-margin-top: calc(var(--topbar-height) + var(--space-4));
	}

	.maker:focus {
		outline: none;
	}

	.maker :global(.quiz) {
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

	legend,
	.legend {
		margin-bottom: var(--space-3);
		padding: 0;
		font-size: var(--text-sub);
		font-weight: 600;
	}

	.units {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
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
		box-shadow: var(--shadow-soft);
		cursor: pointer;
		transition:
			background-color var(--dur-hover) var(--ease),
			border-color var(--dur-hover) var(--ease),
			box-shadow var(--dur-hover) var(--ease),
			transform var(--dur-hover) var(--ease);
	}

	.choice:hover {
		border-color: var(--line-accent);
		box-shadow: var(--shadow-lift);
		transform: translateX(calc(5px * var(--move)));
	}

	.tick {
		display: grid;
		flex: none;
		place-items: center;
		width: 26px;
		height: 26px;
		margin-left: auto;
		border-radius: 50%;
		background: var(--accent-strong);
		color: var(--on-strong);
		transform: scale(0);
		transition: transform var(--dur-play) var(--spring);
	}

	.choice:has(input:checked) .tick {
		transform: none;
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
		border-color: var(--line-accent);
		background: var(--accent);
		box-shadow: inset 0 0 0 1px var(--line-accent);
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
