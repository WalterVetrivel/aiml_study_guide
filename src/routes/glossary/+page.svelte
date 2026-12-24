<script lang="ts">
	import { Search } from '@lucide/svelte';
	import { glossary } from '#lib/data/glossary';
	import { SITE_NAME, isLive } from '#lib/data/nav';
	import { href } from '#lib/paths';

	let query = $state('');
	const sorted = [...glossary].sort((a, b) => a.term.localeCompare(b.term));
	const filtered = $derived(
		sorted.filter((g) =>
			(g.term + ' ' + g.definition).toLowerCase().includes(query.trim().toLowerCase())
		)
	);
</script>

<svelte:head>
	<title>Glossary | {SITE_NAME}</title>
</svelte:head>

<div class="glossary">
	<h1>Glossary</h1>
	<p class="lead">
		Short definitions of the terms used in this guide. Each links to where it is taught.
	</p>

	<div class="filter">
		<label for="glossary-filter"><Search size={18} aria-hidden="true" /> Filter terms</label>
		<input id="glossary-filter" type="search" bind:value={query} autocomplete="off" />
		<p class="count" aria-live="polite">{filtered.length} of {glossary.length} terms</p>
	</div>

	<dl class="terms">
		{#each filtered as g (g.id)}
			<div class="entry" id={g.id}>
				<dt>{g.term}</dt>
				<dd>
					<p>{g.definition}</p>
					{#if g.example}<p class="ex"><span class="label">Example</span> {g.example}</p>{/if}
					{#if g.taught && isLive(g.taught)}<p>
							<a href={href(g.taught)}>Where it is taught</a>
						</p>{/if}
				</dd>
			</div>
		{/each}
	</dl>
</div>

<style>
	.glossary {
		display: grid;
		gap: var(--space-5);
		padding: var(--space-4) 0 var(--space-6);
	}

	.filter {
		position: sticky;
		top: calc(var(--topbar-height) + var(--space-2));
		z-index: 5;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-3);
		padding: var(--space-3) var(--space-4);
		border: var(--border);
		border-radius: var(--radius-card);
		background: var(--surface);
		box-shadow: var(--shadow-card);
	}

	label {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		font-weight: 600;
	}

	input {
		flex: 1;
		min-width: 12rem;
		min-height: 44px;
		padding: var(--space-2) var(--space-3);
		border: var(--border-control);
		border-radius: var(--radius);
		background: var(--surface);
		color: var(--ink);
		font: inherit;
	}

	.count {
		font-size: var(--text-small);
		color: var(--ink-muted);
	}

	.terms {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--space-4);
		margin: 0;
	}

	.entry {
		overflow: hidden;
		border: var(--border);
		border-radius: var(--radius);
		background: var(--surface);
	}

	dt {
		padding: var(--space-2) var(--space-4);
		border-bottom: var(--border);
		background: var(--surface-muted);
		font-weight: 600;
	}

	dd {
		margin: 0;
		padding: var(--space-3) var(--space-4);
		display: grid;
		gap: var(--space-2);
	}

	.ex .label {
		font-weight: 600;
	}

	@media (max-width: 899px) {
		.terms {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
