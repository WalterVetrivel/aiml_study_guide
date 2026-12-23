<script lang="ts">
	/**
	 * SEND + MORE = MONEY solved by constraint reasoning, one deduction at a
	 * time. Each step names the column and the constraint used, and the table
	 * shows the letters fixed so far. No guessing is needed except at the end,
	 * where three cases are tried and two fail.
	 */
	import Figure from '#lib/viz/core/Figure.svelte';
	import StepControls from '#lib/viz/core/StepControls.svelte';
	import { Stepper, type Step } from '#lib/viz/core/stepper.svelte';

	interface CStep extends Step {
		fixed: Record<string, number>;
		carries: Record<string, number>;
		/** Column being reasoned about: 1 is the units column, 5 the leftmost */
		column?: number;
	}

	const letters = ['S', 'E', 'N', 'D', 'M', 'O', 'R', 'Y'];

	const raw: Omit<CStep, 'fixed' | 'carries'>[] = [
		{
			caption:
				'Set-up. Eight different letters, each a different digit (Alldiff). S and M cannot be 0, because they start numbers. Each column adds two digits and a carry c from the column on its right.'
		},
		{
			caption:
				'Column 5: M is the carry out of the thousands column. A carry from adding two digits plus a carry is at most 1, and M ≠ 0, so M = 1.',
			column: 5
		},
		{
			caption:
				'Column 4: S + M + c3 = O + 10. With M = 1, S + 1 + c3 is at least 10, so S is 8 or 9 and O = S + 1 + c3 − 10 is 0 or 1. O ≠ M = 1, so O = 0.',
			column: 4
		},
		{
			caption:
				'Column 3: E + O + c2 = N + 10·c3, so E + c2 = N + 10·c3. If c3 = 1, then E = 9, c2 = 1 and N = 0, but O is already 0. So c3 = 0, and from column 4, S + 1 = 10: S = 9.',
			column: 3
		},
		{
			caption: 'Column 3 again: E + c2 = N. N ≠ E, so c2 = 1 and N = E + 1.',
			column: 3
		},
		{
			caption:
				'Column 2: N + R + c1 = E + 10·c2 = E + 10. Put N = E + 1: R = 9 − c1. R ≠ 9 because S = 9, so c1 = 1 and R = 8.',
			column: 2
		},
		{
			caption:
				'Column 1: D + E = Y + 10 (c1 = 1). The digits left are 2, 3, 4, 5, 6, 7. Y ≥ 2, so D + E ≥ 12, and N = E + 1 must also be free.',
			column: 1
		},
		{
			caption:
				'Try the values of E. E = 7 gives N = 8, already R. E = 6 gives N = 7, and then D ≥ 6 is impossible with 6 and 7 used. E = 4 or less needs D ≥ 8. Only E = 5 works: N = 6, D = 7 and Y = 7 + 5 − 10 = 2.',
			column: 1
		},
		{
			caption: 'Check: 9567 + 1085 = 10652. Every constraint is satisfied.'
		}
	];

	const fixedAt: Record<string, number>[] = [
		{},
		{ M: 1 },
		{ M: 1, O: 0 },
		{ M: 1, O: 0, S: 9 },
		{ M: 1, O: 0, S: 9 },
		{ M: 1, O: 0, S: 9, R: 8 },
		{ M: 1, O: 0, S: 9, R: 8 },
		{ M: 1, O: 0, S: 9, R: 8, E: 5, N: 6, D: 7, Y: 2 },
		{ M: 1, O: 0, S: 9, R: 8, E: 5, N: 6, D: 7, Y: 2 }
	];
	const carriesAt: Record<string, number>[] = [
		{},
		{ c4: 1 },
		{ c4: 1 },
		{ c4: 1, c3: 0 },
		{ c4: 1, c3: 0, c2: 1 },
		{ c4: 1, c3: 0, c2: 1, c1: 1 },
		{ c4: 1, c3: 0, c2: 1, c1: 1 },
		{ c4: 1, c3: 0, c2: 1, c1: 1 },
		{ c4: 1, c3: 0, c2: 1, c1: 1 }
	];
	const steps: CStep[] = raw.map((r, i) => ({ ...r, fixed: fixedAt[i], carries: carriesAt[i] }));

	const stepper = new Stepper<CStep>(steps);
	const s = $derived(stepper.current ?? steps[0]);

	// Rows of the sum, right-aligned in 5 columns
	const rows = [
		{ op: '', word: ' SEND' },
		{ op: '+', word: ' MORE' },
		{ op: '=', word: 'MONEY' }
	];
	const cell = (ch: string) =>
		ch === ' ' ? '' : s.fixed[ch] !== undefined ? String(s.fixed[ch]) : ch;
	const isDigit = (ch: string) => ch !== ' ' && s.fixed[ch] !== undefined;
</script>

<Figure
	title="Cryptarithmetic: SEND + MORE = MONEY"
	summary="Each letter stands for a different digit, and the sum must be correct. Constraint reasoning column by column fixes the letters one at a time. Step through to follow each deduction."
	onkeydown={stepper.onkeydown}
>
	{#snippet visual()}
		<div class="sum" role="img" aria-label={`The sum so far. ${s.caption}`}>
			<div class="row carries" aria-hidden="true">
				<span class="op"></span>
				{#each [4, 3, 2, 1] as c (c)}
					<span class="carry" class:hot={s.column === c + 1}>
						{s.carries[`c${c}`] !== undefined ? `c${c}=${s.carries[`c${c}`]}` : ''}
					</span>
				{/each}
				<span class="carry"></span>
			</div>
			{#each rows as r (r.word)}
				<div class="row" class:total={r.op === '='}>
					<span class="op">{r.op}</span>
					{#each [...r.word] as ch, i (i)}
						<span
							class="d"
							class:digit={isDigit(ch)}
							class:hot={s.column !== undefined && 5 - i === s.column}
						>
							{cell(ch)}
						</span>
					{/each}
				</div>
			{/each}
		</div>
		<table class="letters">
			<thead>
				<tr>
					{#each letters as l (l)}<th scope="col">{l}</th>{/each}
				</tr>
			</thead>
			<tbody>
				<tr>
					{#each letters as l (l)}<td>{s.fixed[l] ?? '?'}</td>{/each}
				</tr>
			</tbody>
		</table>
	{/snippet}

	{#snippet controls()}
		<StepControls {stepper} />
	{/snippet}

	{#snippet table()}
		<table>
			<thead><tr><th>Step</th><th>Deduction</th></tr></thead>
			<tbody>
				{#each steps as row, i (i)}
					<tr><td>{i + 1}</td><td>{row.caption}</td></tr>
				{/each}
			</tbody>
		</table>
	{/snippet}
</Figure>

<style>
	.sum {
		display: grid;
		gap: 4px;
		width: max-content;
		margin: 0 auto var(--space-4);
		font-family: var(--font-mono);
		font-weight: 600;
	}

	.row {
		display: grid;
		grid-template-columns: 32px repeat(5, 48px);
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

	.d {
		display: grid;
		place-items: center;
		height: 48px;
		border: var(--border-control);
		border-radius: var(--radius);
		background: var(--surface);
		font-size: 1.5rem;
	}

	.d:empty {
		border-color: transparent;
		background: none;
	}

	.d.digit {
		border-color: var(--first-ink);
		background: var(--first-tint);
	}

	.d.hot {
		outline: 3px dashed var(--second-ink);
		outline-offset: 2px;
	}

	.carry {
		font-size: 0.75rem;
		text-align: center;
		color: var(--ink-muted);
		align-self: end;
	}

	.carry.hot {
		color: var(--second-ink);
		text-decoration: underline;
	}

	.letters {
		margin: 0 auto;
		text-align: center;
	}

	.letters th,
	.letters td {
		min-width: 2.2rem;
		padding: var(--space-1);
	}
	/* Narrow phones: smaller squares so the sum fits without sideways scroll */
	@media (width < 400px) {
		.row {
			grid-template-columns: 24px repeat(5, 38px);
		}

		.d {
			height: 38px;
			font-size: 1.2rem;
		}
	}
</style>
