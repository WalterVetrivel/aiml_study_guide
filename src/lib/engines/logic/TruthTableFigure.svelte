<script lang="ts">
	/**
	 * Type sentences and see their truth table. With a knowledge base, rows where
	 * every KB sentence is true are highlighted, so you can check entailment by
	 * model checking: KB ⊨ α when α is true in every highlighted row.
	 */
	import Figure from '#lib/viz/core/Figure.svelte';
	import { parse, show, type Formula } from './formula';
	import { truthTable } from './propositional';

	interface Props {
		title?: string;
		/** Knowledge base sentences, one per line */
		kb?: string;
		/** Query sentence α */
		query?: string;
	}

	let {
		title = 'Truth table and entailment',
		kb: kbProp = 'P ⇒ Q\nP',
		query: queryProp = 'Q'
	}: Props = $props();
	// svelte-ignore state_referenced_locally
	let kbText = $state(kbProp);
	// svelte-ignore state_referenced_locally
	let queryText = $state(queryProp);
	const kid = $props.id();

	const parsed = $derived.by(() => {
		try {
			const kb = kbText
				.split('\n')
				.map((l) => l.trim())
				.filter(Boolean)
				.map(parse);
			const q = queryText.trim() ? parse(queryText) : null;
			return { kb, q, error: '' };
		} catch (e) {
			return { kb: [] as Formula[], q: null, error: (e as Error).message };
		}
	});
	const table = $derived(
		parsed.error ? null : truthTable(parsed.q ? [...parsed.kb, parsed.q] : parsed.kb)
	);
	const tooBig = $derived((table?.symbols.length ?? 0) > 6);
	const kbRow = (values: boolean[]) => values.slice(0, parsed.kb.length).every(Boolean);
	const verdict = $derived.by(() => {
		if (!table || !parsed.q) return '';
		const rows = table.rows.filter((r) => kbRow(r.values));
		if (!rows.length)
			return 'The KB has no models (it is unsatisfiable), so it entails every sentence.';
		const bad = rows.find((r) => !r.values[parsed.kb.length]);
		return bad
			? `KB does not entail ${show(parsed.q)}: in the model ${Object.entries(bad.model)
					.map(([k, v]) => `${k} = ${v ? 'true' : 'false'}`)
					.join(', ')} the KB is true but ${show(parsed.q)} is false.`
			: `KB ⊨ ${show(parsed.q)}: it is true in all ${rows.length} model${rows.length === 1 ? '' : 's'} of the KB.`;
	});
	const tf = (b: boolean) => (b ? 'T' : 'F');
</script>

<Figure
	{title}
	summary="Each row is one model: one way of making every symbol true or false. Highlighted rows are the models of the knowledge base."
>
	{#snippet visual()}
		{#if parsed.error}
			<p class="error" role="alert">Could not read the sentence: {parsed.error}</p>
		{:else if tooBig}
			<p>
				That uses {table?.symbols.length} symbols, which needs {2 ** (table?.symbols.length ?? 0)} rows.
				Try 6 or fewer.
			</p>
		{:else if table}
			<div class="scroll">
				<table class="tt">
					<thead>
						<tr>
							{#each table.symbols as s (s)}<th>{s}</th>{/each}
							{#each parsed.kb as f, i (i)}<th class="kb">{show(f)}</th>{/each}
							{#if parsed.q}<th class="q">{show(parsed.q)}</th>{/if}
						</tr>
					</thead>
					<tbody>
						{#each table.rows as r, i (i)}
							<tr class:model={parsed.kb.length > 0 && kbRow(r.values)}>
								{#each table.symbols as s (s)}<td>{tf(r.model[s])}</td>{/each}
								{#each r.values as v, j (j)}<td class:t={v}>{tf(v)}</td>{/each}
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{/if}
	{/snippet}
	{#snippet controls()}
		<div class="field">
			<label for={`${kid}-kb`}>Knowledge base (one sentence per line)</label>
			<textarea id={`${kid}-kb`} rows="5" bind:value={kbText} spellcheck="false"></textarea>
		</div>
		<div class="field">
			<label for={`${kid}-q`}>Query α</label>
			<input id={`${kid}-q`} bind:value={queryText} spellcheck="false" />
		</div>
		<p class="hint">Type ¬ ∧ ∨ ⇒ ⇔ or ~ &amp; | =&gt; &lt;=&gt;.</p>
	{/snippet}
	{#snippet results()}
		<p aria-live="polite">{verdict}</p>
	{/snippet}
</Figure>

<style>
	.scroll {
		overflow-x: auto;
	}

	.tt {
		border-collapse: collapse;
		font-variant-numeric: tabular-nums;
		background: var(--surface);
	}

	.tt th,
	.tt td {
		border: var(--border-small);
		padding: 2px 10px;
		text-align: center;
	}

	.tt th {
		background: var(--surface-muted);
		font-weight: 600;
		white-space: nowrap;
	}

	.tt td.t {
		font-weight: 600;
	}

	.tt tr.model td {
		background: var(--first-tint);
	}

	.field {
		display: grid;
		gap: var(--space-1);
	}

	label {
		font-weight: 600;
		font-size: var(--text-small);
	}

	textarea,
	input {
		width: 100%;
		border: var(--border-control);
		border-radius: var(--radius);
		background: var(--surface);
		color: var(--ink);
		font: inherit;
		font-family: var(--font-mono);
		padding: var(--space-2);
	}

	.hint {
		font-size: var(--text-small);
		color: var(--ink-muted);
	}

	.error {
		font-weight: 600;
	}
</style>
