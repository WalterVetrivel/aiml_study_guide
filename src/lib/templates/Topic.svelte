<script lang="ts" module>
	// Markdown elements that a component replaces on every topic page
	import Table from '#lib/components/content/Table.svelte';
	export { Table as table };
</script>

<script lang="ts">
	/**
	 * Template for every topic page written in Markdown (.svx).
	 * Frontmatter: id (topic id from nav.ts), and optionally title and summary
	 * for pages that are not topics, such as the style guide. An optional
	 * `reading` list adds Further reading after the quiz. Related videos come
	 * from src/lib/data/videos.ts, keyed by topic id.
	 * Lab pages set `lab` (a slug from labs.ts) instead of id.
	 */
	import type { Snippet } from 'svelte';
	import { onDestroy } from 'svelte';
	import { prevNext, topicById, unitByNumber, SITE_NAME, type TextbookRef } from '#lib/data/nav';
	import { labBySlug, labsForTopic, labTopics, prevNextLab, topicLink } from '#lib/data/labs';
	import LabLinks from '#lib/components/labs/LabLinks.svelte';
	import LabSource from '#lib/components/labs/LabSource.svelte';
	import TextbookRefs from '#lib/components/content/TextbookRefs.svelte';
	import DisclaimerNote from '#lib/components/content/DisclaimerNote.svelte';
	import OnThisPage from '#lib/components/layout/OnThisPage.svelte';
	import PrevNext from '#lib/components/layout/PrevNext.svelte';
	import { toc } from '#lib/components/layout/toc.svelte';
	import { videosFor } from '#lib/data/videos';
	import ExploreFurther, { type ExternalLink } from '#lib/components/content/ExploreFurther.svelte';

	interface Props {
		id?: string;
		lab?: string;
		title?: string;
		summary?: string;
		refs?: TextbookRef[];
		reading?: ExternalLink[];
		children: Snippet;
	}

	let { id, lab: labSlug, title, summary, refs, reading, children }: Props = $props();

	const topic = $derived(id ? topicById(id) : undefined);
	const lab = $derived(labSlug ? labBySlug(labSlug) : undefined);
	const unit = $derived(topic ? unitByNumber(topic.unit) : undefined);
	// A lab takes the colour of the unit that teaches it
	const accent = $derived(
		unit?.accent ?? (lab && unitByNumber(labTopics(lab)[0].unit).accent) ?? ''
	);
	const pageTitle = $derived(topic?.title ?? lab?.title ?? title ?? '');
	const pageSummary = $derived(topic?.summary ?? lab?.summary ?? summary ?? '');
	const relatedLabs = $derived(id ? labsForTopic(id) : []);
	const links = $derived.by(() => {
		if (labSlug) return prevNextLab(labSlug);
		const { prev, next } = id ? prevNext(id) : {};
		return { prev: prev && topicLink(prev), next: next && topicLink(next) };
	});
	const pageRefs = $derived(topic?.refs ?? refs ?? []);
	const videos = $derived(videosFor(id));

	let article: HTMLElement | undefined = $state();

	$effect(() => {
		if (article) toc.scan(article);
	});

	onDestroy(() => toc.clear());
</script>

<svelte:head>
	<title>{pageTitle}{lab ? ' lab' : ''} | {SITE_NAME}</title>
	{#if pageSummary}<meta name="description" content={pageSummary} />{/if}
</svelte:head>

<div class="topic {accent}">
	<header class="header">
		{#if unit}<p class="tag filled">Unit {unit.number}: {unit.title}</p>{/if}
		{#if lab}<p class="tag filled">Exercise {lab.no}</p>{/if}
		<h1>{pageTitle}</h1>
		{#if pageSummary}<p class="summary">{pageSummary}</p>{/if}
		<TextbookRefs refs={pageRefs} />
		{#if lab}<LabSource {lab} />{/if}
	</header>

	<div class="layout">
		<div class="main-col">
			<DisclaimerNote />
			<article class="prose" bind:this={article}>
				{@render children()}
				<ExploreFurther {reading} {videos} />
			</article>
			{#if relatedLabs.length}<LabLinks labs={relatedLabs} />{/if}
			<PrevNext {...links} kind={lab ? 'exercises' : 'topics'} />
		</div>
		<aside class="rightnav">
			<OnThisPage />
		</aside>
	</div>
</div>

<style>
	.header {
		display: grid;
		gap: var(--space-3);
		justify-items: start;
		padding: var(--space-5);
		margin-bottom: var(--space-5);
		border: var(--border);
		border-radius: var(--radius);
		background: var(--surface);
		box-shadow: var(--shadow-card);
	}

	/* A long unit title wraps instead of making a phone page scroll sideways */
	.header .tag {
		white-space: normal;
	}

	.summary {
		font-size: var(--text-sub);
		max-width: var(--measure);
	}

	.layout {
		display: grid;
		grid-template-columns: minmax(0, 1fr) var(--rightnav-width);
		gap: var(--space-7);
		align-items: start;
	}

	.main-col {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-5);
		min-width: 0;
	}

	/* Fills the column, so its right edge meets the study note and the Next button */
	.main-col > .prose {
		max-width: none;
	}

	.rightnav {
		position: sticky;
		top: calc(var(--topbar-height) + var(--space-4));
		max-height: calc(100dvh - var(--topbar-height) - var(--space-6));
		overflow-y: auto;
		scrollbar-width: thin;
		padding: var(--space-1);
	}

	@media (max-width: 1199px) {
		.layout {
			grid-template-columns: minmax(0, 1fr);
		}
		.rightnav {
			display: none;
		}
	}

	/* Long words such as "representation" must fit on the smallest phones */
	@media (max-width: 399px) {
		h1 {
			font-size: var(--text-section);
		}
	}
</style>
