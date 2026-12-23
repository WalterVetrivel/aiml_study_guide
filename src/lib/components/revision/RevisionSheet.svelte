<script lang="ts">
	/**
	 * The key points of every topic in a unit on one page. The same files are on
	 * the topic pages. On paper it is A4, in dark text on white, without the menus.
	 */
	import type { Component } from 'svelte';
	import { Download, Printer } from '@lucide/svelte';
	import { SITE_NAME, topicPath, topicsForUnit, unitByNumber } from '#lib/data/nav';
	import UnitTabs from '#lib/components/pages/UnitTabs.svelte';
	import { href } from '#lib/paths';
	import { pdfPath } from './pdf';
	import TopicPoints from './TopicPoints.svelte';

	interface Props {
		number: number;
		/** File path to the key points in it */
		points: Record<string, Component>;
	}

	let { number, points }: Props = $props();
	const unit = $derived(unitByNumber(number));
	const topics = $derived(
		topicsForUnit(number).map((topic) => ({
			...topic,
			Body: points[`/src/lib/revision/${unit.slug}/${topic.slug}.svx`]
		}))
	);
</script>

<svelte:head>
	<title>Unit {number} revision sheet | {SITE_NAME}</title>
	<meta
		name="description"
		content={`The key points and formulas of every topic in Unit ${number}: ${unit.title}.`}
	/>
</svelte:head>

<div class="sheet-page {unit.accent}">
	<UnitTabs base="/revision" current={number} label="Revision sheets" />

	<header>
		<div>
			<p class="tag filled">Revision sheet</p>
			<h1>Unit {number}: {unit.title}</h1>
			<p class="lead">The key points and formulas of every topic in this unit.</p>
		</div>
		<div class="actions">
			<a class="btn primary" href={href(pdfPath(number))} download rel="external">
				<Download size={18} aria-hidden="true" /> Download PDF
			</a>
			<button type="button" class="btn" onclick={() => window.print()}>
				<Printer size={18} aria-hidden="true" /> Print
			</button>
		</div>
	</header>

	<div class="sheet">
		{#each topics as { id, title, slug, Body, ...topic } (id)}
			<section aria-labelledby={slug}>
				<h2 id={slug}><a href={href(topicPath({ id, title, slug, ...topic }))}>{title}</a></h2>
				<div class="points"><TopicPoints id={slug} {Body} /></div>
			</section>
		{/each}
	</div>
</div>

<style>
	.sheet-page {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-5);
		padding-bottom: var(--space-6);
	}

	header {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-4) var(--space-6);
		padding: var(--space-5);
		border: var(--border);
		border-radius: var(--radius);
		background: var(--surface);
		box-shadow: var(--shadow-card);
	}

	h1 {
		margin: var(--space-2) 0;
		font-size: var(--text-section);
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}

	.sheet {
		columns: 2;
		column-gap: var(--space-5);
	}

	section {
		break-inside: avoid;
		margin-bottom: var(--space-5);
		padding: var(--space-4) var(--space-5) var(--space-5);
		border: var(--border);
		border-radius: var(--radius);
		background: var(--surface);
		box-shadow: var(--shadow-card);
	}

	h2 {
		margin-bottom: var(--space-3);
		font-size: var(--text-sub);
	}

	h2 a {
		color: var(--accent-ink);
		text-decoration: none;
	}

	h2 a:hover {
		text-decoration: underline;
	}

	.points > :global(* + *) {
		margin-block: var(--space-3) 0;
	}

	.points :global(h3) {
		font-size: var(--text-body);
	}

	.points :global(ul) {
		display: grid;
		gap: var(--space-2);
		padding-left: var(--space-5);
	}

	.points > :global(ul:first-child) {
		margin: 0;
	}

	.points :global(li::marker) {
		color: var(--accent-ink);
	}

	.points :global(.table-scroll) {
		overflow-x: auto;
		border: var(--border);
		border-radius: var(--radius);
	}

	.points :global(th),
	.points :global(td) {
		padding: var(--space-1) var(--space-3);
		text-align: left;
		vertical-align: top;
	}

	.points :global(th) {
		background: var(--surface-muted);
		font-weight: 600;
	}

	.points :global(tbody tr) {
		border-top: var(--border-small);
	}

	@media (max-width: 1099px) {
		.sheet {
			columns: 1;
		}
	}

	@media print {
		.sheet-page {
			display: block;
			padding: 0;
			font-size: 9.5pt;
			line-height: 1.4;
		}

		header {
			display: block;
			margin-bottom: 4mm;
			padding: 0 0 2mm;
			border: 0;
			border-bottom: 1.5pt solid var(--accent-ink);
			border-radius: 0;
			box-shadow: none;
		}

		h1 {
			margin: 0;
			font-size: 17pt;
		}

		.tag,
		.lead,
		.actions {
			display: none;
		}

		.sheet {
			columns: 1;
		}

		section {
			break-inside: auto;
			margin: 0 0 5mm;
			padding: 0;
			border: 0;
			box-shadow: none;
		}

		h2 {
			margin-bottom: 1.5mm;
			font-size: 12.5pt;
			break-after: avoid;
		}

		.points :global(h3) {
			font-size: 10pt;
			break-after: avoid;
		}

		.points > :global(* + *) {
			margin-top: 2mm;
		}

		.points > :global(h3 + ul) {
			margin-top: 1mm;
		}

		.points :global(ul) {
			display: block;
		}

		.points :global(ul > li:first-child) {
			break-after: avoid;
		}

		/* The formulas of a topic stay together */
		.points :global(li),
		.points > :global(h3 + ul),
		.points :global(.table-scroll) {
			break-inside: avoid;
		}

		.points :global(li + li) {
			margin-top: 0.8mm;
		}

		.points :global(.table-scroll) {
			overflow: visible;
		}
	}
</style>
