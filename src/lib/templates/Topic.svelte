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
	 * `reading` list adds web pages to Further reading. The introduction and what
	 * the reader learns come from src/lib/data/introductions.ts, and videos from
	 * src/lib/data/videos.ts, both by topic id.
	 * Lab pages set `lab` (a slug from labs.ts) instead of id.
	 */
	import type { Snippet } from 'svelte';
	import { onDestroy } from 'svelte';
	import { page } from '$app/state';
	import { outlines } from 'virtual:outlines';
	import { prevNext, topicById, unitByNumber, SITE_NAME, type TextbookRef } from '#lib/data/nav';
	import { labBySlug, labsForTopic, labTopics, prevNextLab, topicLink } from '#lib/data/labs';
	import { gamesForTopic } from '#lib/games/games';
	import GameLinks from '#lib/games/ui/GameLinks.svelte';
	import LabNote from '#lib/components/labs/LabNote.svelte';
	import LabSource from '#lib/components/labs/LabSource.svelte';
	import OnThisPage from '#lib/components/layout/OnThisPage.svelte';
	import PrevNext from '#lib/components/layout/PrevNext.svelte';
	import { toc } from '#lib/components/layout/toc.svelte';
	import { reading as lastRead } from '#lib/stores/reading.svelte';
	import { videosFor } from '#lib/data/videos';
	import { introductions } from '#lib/data/introductions';
	import PageIntro from '#lib/components/content/PageIntro.svelte';
	import FurtherReading, { type ExternalLink } from '#lib/components/content/FurtherReading.svelte';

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
	const introduction = $derived(id ? introductions[id] : undefined);
	const videos = $derived(videosFor(id));

	let article: HTMLElement | undefined = $state();

	$effect(() => {
		if (article) toc.scan(article);
	});

	// Remembers where the reader is, for the Continue button on the home page
	$effect(() => {
		if (!topic || !toc.active) return;
		const at = toc.items.findIndex((item) => item.id === toc.active);
		lastRead.save(topic.id, at > 0 ? toc.items[at] : undefined);
	});

	onDestroy(() => toc.clear());
</script>

<svelte:head>
	<title>{pageTitle}{lab ? ' lab' : ''} | {SITE_NAME}</title>
	{#if pageSummary}<meta name="description" content={pageSummary} />{/if}
</svelte:head>

<div class="topic {accent}">
	<PageIntro
		title={pageTitle}
		intro={introduction?.intro ?? pageSummary}
		outcomes={introduction?.outcomes}
		outline={outlines[page.route.id ?? '']}
		reading={!lab}
		games={!!id && gamesForTopic(id).length > 0}
		tag={lab && `Exercise ${lab.no}`}
	>
		{#if lab}
			<LabSource {lab} />
			<LabNote />
		{/if}
	</PageIntro>

	<div class="layout">
		<div class="main-col">
			<article class="prose" bind:this={article}>
				{@render children()}
				{#if id}<GameLinks topic={id} />{/if}
				{#if !lab}
					<FurtherReading refs={pageRefs} labs={relatedLabs} {reading} {videos} />
				{/if}
			</article>
			<PrevNext {...links} kind={lab ? 'exercises' : 'topics'} />
		</div>
		<aside class="rightnav">
			<OnThisPage />
		</aside>
	</div>
</div>

<style>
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

	/* Fills the column, so its right edge meets the Next button */
	.main-col > .prose {
		max-width: none;
	}

	.main-col > .prose > :global(h2:first-child) {
		margin-top: 0;
	}

	.rightnav {
		position: sticky;
		top: calc(var(--topbar-height) + var(--space-4));
		max-height: calc(100dvh - var(--topbar-height) - var(--space-6));
		overflow-y: auto;
		scrollbar-width: thin;
		padding: var(--space-1);
	}

	@media (max-width: 1239px) {
		.layout {
			grid-template-columns: minmax(0, 1fr);
		}
		.rightnav {
			display: none;
		}
	}
</style>
