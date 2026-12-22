<script lang="ts">
	/** The 36 outcomes of two dice. Fixing the first die removes the outcomes that no longer fit. */
	import Figure from '#lib/viz/core/Figure.svelte';
	import Select from '#lib/viz/core/Select.svelte';

	const faces = [1, 2, 3, 4, 5, 6];
	const outcomes = faces.flatMap((a) => faces.map((b) => ({ a, b })));

	let total = $state('11');
	let die1 = $state('any');

	const fits = (o: { a: number }) => die1 === 'any' || o.a === Number(die1);
	const wins = (o: { a: number; b: number }) => fits(o) && o.a + o.b === Number(total);
	const possible = $derived(outcomes.filter(fits).length);
	const matching = $derived(outcomes.filter(wins).length);
	const query = $derived(
		die1 === 'any' ? `P(Total = ${total})` : `P(Total = ${total} | Die 1 = ${die1})`
	);
	const cellText = (a: number, b: number) =>
		wins({ a, b }) ? 'match' : fits({ a }) ? 'possible' : 'not possible';
</script>

<Figure
	title="Prior and conditional probability with two dice"
	summary="Each square is one outcome of the two dice. Coloured squares have the total you chose. Squares marked × are not possible once you know the first die."
>
	{#snippet visual()}
		<table class="dice">
			<caption>Rows show die 1. Columns show die 2.</caption>
			<thead>
				<tr>
					<td></td>
					{#each faces as b (b)}<th scope="col">{b}</th>{/each}
				</tr>
			</thead>
			<tbody>
				{#each faces as a (a)}
					<tr>
						<th scope="row">{a}</th>
						{#each faces as b (b)}
							<td
								class:win={wins({ a, b })}
								class:out={!fits({ a })}
								aria-label={`${a}, ${b}: ${cellText(a, b)}`}
							>
								{fits({ a }) ? a + b : '×'}
							</td>
						{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	{/snippet}
	{#snippet controls()}
		<Select
			label="Total"
			bind:value={total}
			options={Array.from({ length: 11 }, (_, i) => ({ value: `${i + 2}`, label: `${i + 2}` }))}
		/>
		<Select
			label="Evidence: die 1"
			bind:value={die1}
			options={[
				{ value: 'any', label: 'Not known' },
				...faces.map((f) => ({ value: `${f}`, label: `${f}` }))
			]}
		/>
	{/snippet}
	{#snippet results()}
		<p aria-live="polite">
			<strong>{query}</strong> = {matching} matching out of {possible} possible = {matching}/{possible}
			≈ {(matching / possible).toFixed(3)}
		</p>
	{/snippet}
</Figure>

<style>
	.dice {
		border-collapse: collapse;
		font-variant-numeric: tabular-nums;
		margin: 0 auto;
	}

	caption {
		font-size: var(--text-small);
		margin-bottom: var(--space-2);
	}

	.dice th,
	.dice td {
		width: 2.6rem;
		height: 2.6rem;
		padding: 0;
		text-align: center;
	}

	.dice tbody td {
		border: var(--border-small);
		background: var(--surface);
	}

	.dice tbody td.out {
		background: var(--surface-muted);
		color: var(--ink-muted);
	}

	.dice tbody td.win {
		background: var(--green-strong);
		color: var(--on-strong);
		font-weight: 600;
	}
</style>
