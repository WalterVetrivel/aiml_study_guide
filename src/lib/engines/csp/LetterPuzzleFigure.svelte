<script lang="ts">
	/**
	 * A letter puzzle solved column by column: every deduction as a numbered
	 * step, then the sum with its carries, filled in one step at a time.
	 */
	import Figure from '#lib/viz/core/Figure.svelte';
	import StepControls from '#lib/viz/core/StepControls.svelte';
	import ExamplePart from '#lib/components/content/ExamplePart.svelte';
	import { Stepper } from '#lib/viz/core/stepper.svelte';
	import {
		letterPuzzles,
		letterSteps,
		type LetterPuzzleId,
		type LetterStep
	} from './letterPuzzles';

	let { puzzle }: { puzzle: LetterPuzzleId } = $props();

	const data = $derived(letterPuzzles[puzzle]);
	const words = $derived(data.words);
	const width = $derived(words[2].length);
	const steps = $derived(letterSteps(data));
	const start: LetterStep = {
		caption: 'Each letter is a different digit. No digit is known yet.',
		letters: {},
		carries: {},
		found: ''
	};
	const stepper = new Stepper<LetterStep>([]);
	$effect(() => {
		stepper.setSteps([start, ...steps]);
	});
	const s = $derived(stepper.current ?? start);
	const letters = $derived([...new Set(words.join(''))]);
	const rows = $derived(
		words.map((word, i) => ({ op: ['', '+', '='][i], cells: [...word.padStart(width)] }))
	);
</script>

<ExamplePart kind="steps">
	<ol>
		{#each steps as step (step.caption)}
			<li>
				{#if step.column}<strong>Column {step.column}.</strong>{/if}
				{step.caption}
				{#if step.found}<strong class="found">{step.found}</strong>{/if}
			</li>
		{/each}
	</ol>
</ExamplePart>

<Figure
	title={`${words[0]} + ${words[1]} = ${words[2]}`}
	summary="Column 1 is the units column, on the right. The small numbers above the sum are the carries. The dashed column is the one used in the current step."
	onkeydown={stepper.onkeydown}
>
	{#snippet visual()}
		<div
			class="sum"
			class:six={width === 6}
			role="img"
			aria-label={`The sum so far. ${letters
				.map((l) => `${l} is ${s.letters[l] ?? 'not known'}`)
				.join(', ')}.`}
		>
			<div class="row">
				<span></span>
				{#each [...words[2]].keys() as i (i)}
					{@const carry = s.carries[`c${width - i - 1}`]}
					<span class="carry">{carry ?? ''}</span>
				{/each}
			</div>
			{#each rows as row, r (r)}
				<div class="row" class:total={r === 2}>
					<span class="op">{row.op}</span>
					{#each row.cells as ch, i (i)}
						{#if ch === ' '}
							<span></span>
						{:else}
							<span
								class="cell"
								class:digit={s.letters[ch] !== undefined}
								class:hot={s.column === width - i}
							>
								{s.letters[ch] ?? ch}
							</span>
						{/if}
					{/each}
				</div>
			{/each}
		</div>
	{/snippet}

	{#snippet controls()}
		<StepControls {stepper} />
	{/snippet}

	{#snippet results()}
		<p>
			<strong>Found so far:</strong>
			{letters
				.filter((l) => s.letters[l] !== undefined)
				.map((l) => `${l} = ${s.letters[l]}`)
				.join(', ') || 'nothing yet'}.
		</p>
	{/snippet}

	{#snippet table()}
		<table>
			<thead><tr><th>Step</th><th>Column</th><th>Found</th></tr></thead>
			<tbody>
				{#each steps as step, i (i)}
					<tr>
						<td>{i + 1}</td><td>{step.column ?? 'All'}</td><td>{step.found || 'Fewer choices'}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	{/snippet}
</Figure>

<style>
	ol {
		padding-left: var(--space-5);
	}

	.found {
		color: var(--correct);
	}

	.sum {
		--cell: 46px;
		--columns: 5;
		display: grid;
		gap: 4px;
		width: max-content;
		margin: 0 auto;
		font-family: var(--font-mono);
		font-weight: 600;
	}

	.sum.six {
		--columns: 6;
	}

	.row {
		display: grid;
		grid-template-columns: 24px repeat(var(--columns), var(--cell));
		gap: 4px;
		align-items: center;
	}

	.row.total {
		border-top: 2px solid var(--ink-muted);
		padding-top: 4px;
	}

	.op {
		font-size: 1.5rem;
		text-align: center;
	}

	.carry {
		min-height: 1.5em;
		font-size: var(--text-small);
		text-align: center;
		color: var(--second-ink);
	}

	.cell {
		display: grid;
		place-items: center;
		height: var(--cell);
		border: var(--border-control);
		border-radius: var(--radius);
		background: var(--surface);
		font-size: 1.4rem;
	}

	.cell.digit {
		border-color: var(--line-first);
		background: var(--first-tint);
	}

	.cell.hot {
		outline: 3px dashed var(--second-ink);
		outline-offset: 1px;
	}

	/* The sum fits on narrow phones without sideways scroll */
	@media (max-width: 479px) {
		.sum {
			--cell: 34px;
		}

		.cell {
			font-size: 1.1rem;
		}
	}
</style>
