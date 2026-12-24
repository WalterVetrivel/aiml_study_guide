<script lang="ts">
	import { onDestroy } from 'svelte';
	import { ArrowDownAZ, ArrowRight, Folder, Search } from '@lucide/svelte';
	import { glossary } from '#lib/data/glossary';
	import { find, group, toEntries, type GroupBy } from '#lib/data/glossaryGroups';
	import { SITE_NAME, topicPath, units } from '#lib/data/nav';
	import GlossaryIndex from '#lib/components/glossary/GlossaryIndex.svelte';
	import OptionGroup from '#lib/components/ui/OptionGroup.svelte';
	import { Toc } from '#lib/components/layout/toc.svelte';
	import { href } from '#lib/paths';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let query = $state('');
	/** 0 is every unit */
	let unit = $state(0);
	let by = $state<GroupBy>('letter');

	const entries = $derived(toEntries(data.uses));
	const found = $derived(find(entries, query, unit));
	const groups = $derived(group(found, by, unit));

	/** Search and tooltips link to a term by its id, which can be on the page only once */
	const firstOf = $derived(
		new Map(groups.flatMap((g) => g.entries.map((e) => [e.id, g.id] as const)).reverse())
	);

	let list: HTMLElement | undefined = $state();
	const place = new Toc();
	$effect(() => {
		void groups;
		if (list) place.scan(list);
	});
	onDestroy(() => place.clear());
</script>

<svelte:head>
	<title>Glossary | {SITE_NAME}</title>
	<meta name="description" content="Short definitions of the terms used in this guide." />
</svelte:head>

<div class="glossary">
	<div class="layout">
		<div class="main-col">
			<h1>Glossary</h1>
			<p class="lead">
				Short definitions of the terms used in this guide. Each one links to the topic that teaches
				it.
			</p>

			<div class="filter">
				<div class="search">
					<label for="glossary-filter"><Search size={18} aria-hidden="true" /> Find a term</label>
					<input id="glossary-filter" type="search" bind:value={query} autocomplete="off" />
				</div>
				<div class="choice">
					<span class="legend" aria-hidden="true">Unit</span>
					<OptionGroup
						legend="Show terms from"
						options={[
							{ value: 0, label: 'All' },
							...units.map((u) => ({ value: u.number, label: String(u.number) }))
						]}
						value={unit}
						onchange={(value: number) => (unit = value)}
					/>
				</div>
				<div class="choice">
					<span class="legend" aria-hidden="true">Group by</span>
					<OptionGroup
						legend="Group by"
						options={[
							{ value: 'letter', label: 'A to Z', icon: ArrowDownAZ },
							{ value: 'unit', label: 'Unit', icon: Folder }
						]}
						value={by}
						onchange={(value: GroupBy) => (by = value)}
					/>
				</div>
				<p class="count" aria-live="polite">{found.length} of {glossary.length} terms</p>
			</div>

			<div class="groups" bind:this={list}>
				{#each groups as g (g.id)}
					<section class={g.accent} aria-labelledby={g.id}>
						<h2 id={g.id} class:letter={by === 'letter'}>{g.title}</h2>
						<dl class="card">
							{#each g.entries as entry (entry.id)}
								<div class="entry" id={firstOf.get(entry.id) === g.id ? entry.id : undefined}>
									<dt>{entry.term}</dt>
									<dd>
										<p>{entry.definition}</p>
										{#if entry.example}
											<p><span class="label">Example:</span> {entry.example}</p>
										{/if}
										{#if entry.topic}
											<p class="topics">
												<a href={href(entry.taught ?? topicPath(entry.topic))}>
													{entry.topic.title}<ArrowRight size={16} aria-hidden="true" />
												</a>
												<span class="tag">Unit {entry.topic.unit}</span>
												{#if entry.also.length}
													<span class="also">
														Also in
														{#each entry.also as topic, i (topic.id)}
															{i ? ' and ' : ''}<a href={href(topicPath(topic))}>{topic.title}</a>
															(Unit {topic.unit}){/each}
													</span>
												{/if}
											</p>
										{/if}
									</dd>
								</div>
							{/each}
						</dl>
					</section>
				{:else}
					<p>No term matches. Try fewer letters, or choose all units.</p>
				{/each}
			</div>
		</div>

		{#if groups.length}
			<aside><GlossaryIndex {groups} {by} active={place.active} /></aside>
		{/if}
	</div>
</div>

<style>
	.glossary {
		/* The height of the row of filters */
		--filter: 68px;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-5);
		padding: var(--space-4) 0 var(--space-6);
	}

	.layout {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 132px;
		gap: var(--space-6);
	}

	.main-col {
		min-width: 0;
	}

	.lead {
		margin: var(--space-4) 0;
	}

	.filter {
		position: sticky;
		top: calc(var(--topbar-height) + var(--space-2));
		z-index: 5;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-3) var(--space-4);
		margin-bottom: var(--space-5);
		padding: var(--space-3) var(--space-4);
		border: var(--border-card);
		border-radius: var(--radius);
		background: var(--surface);
		/* Page colour above and below it, so it does not run into the terms that scroll past */
		box-shadow:
			0 var(--space-2) var(--paper),
			0 calc(-1 * var(--space-2)) var(--paper);
	}

	.search {
		display: flex;
		flex: 1 1 16rem;
		align-items: center;
		gap: var(--space-3);
	}

	label {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		font-weight: 600;
		white-space: nowrap;
	}

	input {
		flex: 1;
		width: 0;
		min-width: 6rem;
		min-height: 42px;
		padding: var(--space-2) var(--space-3);
		border: var(--border-control);
		border-radius: var(--radius);
		background: var(--surface);
		color: var(--ink);
		font: inherit;
	}

	.choice {
		display: flex;
		align-items: center;
		gap: var(--space-2);
	}

	.legend {
		font-weight: 600;
	}

	.count {
		color: var(--ink-muted);
		font-size: var(--text-small);
		font-variant-numeric: tabular-nums;
	}

	.groups {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-5);
	}

	h2 {
		margin-bottom: var(--space-2);
		scroll-margin-top: calc(var(--filter) + var(--space-2));
	}

	.letter {
		color: var(--second-ink);
	}

	dl {
		margin: 0;
	}

	.entry {
		display: grid;
		grid-template-columns: minmax(0, 13rem) minmax(0, 1fr);
		gap: var(--space-1) var(--space-5);
		padding: var(--space-3) var(--space-4);
		scroll-margin-top: calc(var(--filter) + var(--space-2));
	}

	.entry + .entry {
		border-top: var(--border-small);
	}

	.entry:target {
		background: var(--second-tint);
	}

	dt {
		font-weight: 700;
	}

	dd {
		display: grid;
		gap: var(--space-1);
		max-width: var(--measure);
		margin: 0;
	}

	.label {
		font-weight: 600;
	}

	.topics {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-1) var(--space-2);
	}

	.topics > a {
		display: inline-flex;
		align-items: center;
		gap: var(--space-1);
		min-height: 28px;
		font-weight: 500;
	}

	.also {
		color: var(--ink-muted);
		font-size: var(--text-small);
	}

	/* The filters take two rows */
	@media (max-width: 1399px) {
		.glossary {
			--filter: 124px;
		}
	}

	@media (max-width: 899px) {
		.glossary {
			--filter: 0px;
		}

		/* Room for the strip of letters */
		.layout {
			grid-template-columns: minmax(0, 1fr);
			padding-right: 20px;
		}

		.filter {
			position: static;
		}

		.search {
			flex-basis: 100%;
		}

		.entry {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
