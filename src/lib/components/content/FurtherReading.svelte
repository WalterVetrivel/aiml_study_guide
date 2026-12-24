<script lang="ts" module>
	export interface ExternalLink {
		title: string;
		url: string;
		/** Publisher, author or channel, for example "Stanford CS221" */
		source?: string;
		/** One short line on what the reader gets from it */
		note?: string;
	}
</script>

<script lang="ts">
	/**
	 * The last section of a topic page: the textbook sections, the lab exercises
	 * that use the topic, web pages and videos. Web pages come from `reading` in the
	 * page frontmatter, and the rest from src/lib/data. A list without items is left out.
	 */
	import {
		ArrowRight,
		BookMarked,
		ExternalLink as LinkIcon,
		FlaskConical,
		Globe,
		Library,
		Video
	} from '@lucide/svelte';
	import { BOOKS, type TextbookRef } from '#lib/data/nav';
	import { labPath, type Lab } from '#lib/data/labs';
	import { href } from '#lib/paths';

	interface Props {
		refs?: TextbookRef[];
		labs?: Lab[];
		reading?: ExternalLink[];
		videos?: ExternalLink[];
	}

	let { refs = [], labs = [], reading = [], videos = [] }: Props = $props();

	const safe = (links: ExternalLink[]) => links.filter((l) => l.url.startsWith('https://'));
	const books = $derived([...new Set(refs.map((r) => r.book))]);
	const web = $derived(
		[
			{ label: 'On the web', icon: Globe, links: safe(reading) },
			{ label: 'Videos', icon: Video, links: safe(videos) }
		].filter((l) => l.links.length)
	);
</script>

<section class="further" aria-labelledby="further-reading">
	<h2 id="further-reading" data-toc-group="revise">
		<BookMarked size={24} aria-hidden="true" /> Further reading
	</h2>
	<div class="card">
		{#if refs.length}
			<div class="list">
				<p class="label"><Library size={18} aria-hidden="true" /> In the textbooks</p>
				{#each books as book (book)}
					<p class="book">{BOOKS[book]}</p>
					<ul>
						{#each refs.filter((r) => r.book === book) as ref (ref.sections)}
							<li class="ref">
								<span class="sections">Section {ref.sections}</span>
								<span>{ref.title}</span>
							</li>
						{/each}
					</ul>
				{/each}
			</div>
		{/if}
		{#if labs.length}
			<div class="list">
				<p class="label"><FlaskConical size={18} aria-hidden="true" /> Try it in the lab</p>
				<ul>
					{#each labs as lab (lab.slug)}
						<li>
							<a class="row" href={href(labPath(lab))}>
								<span class="name">Exercise {lab.no}: {lab.title}</span>
								<ArrowRight size={18} aria-hidden="true" />
							</a>
						</li>
					{/each}
				</ul>
			</div>
		{/if}
		{#each web as group (group.label)}
			<div class="list">
				<p class="label"><group.icon size={18} aria-hidden="true" /> {group.label}</p>
				<ul>
					{#each group.links as link (link.url)}
						<li>
							<a class="row" href={link.url} target="_blank" rel="noopener noreferrer">
								<span class="text">
									<span class="name">{link.title}</span>
									{#if link.source}<span class="source">{link.source}</span>{/if}
									{#if link.note}<span class="source">{link.note}</span>{/if}
								</span>
								<LinkIcon size={18} aria-hidden="true" />
								<span class="visually-hidden">(opens in a new tab)</span>
							</a>
						</li>
					{/each}
				</ul>
			</div>
		{/each}
		<p class="fine">
			This guide helps you study. Always check against your prescribed textbooks and class notes,
			which are the final word for your exams.
		</p>
	</div>
</section>

<style>
	.further {
		margin-top: var(--space-7);
	}

	h2 {
		display: flex;
		align-items: center;
		gap: 10px;
		margin: 0 0 var(--space-4);
	}

	h2 :global(svg),
	.label :global(svg) {
		flex: none;
		color: var(--second-ink);
	}

	.card {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-4);
		padding: 18px 22px;
	}

	.label {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		margin-bottom: var(--space-1);
		font-weight: 600;
	}

	.book {
		color: var(--ink-muted);
	}

	.book ~ .book {
		margin-top: var(--space-3);
	}

	ul {
		list-style: none;
		margin: var(--space-1) 0 0;
		padding: 0;
	}

	.ref {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--space-1) var(--space-3);
		margin: 0;
		padding: var(--space-1) 0;
	}

	.sections {
		padding: 1px var(--space-2);
		border-radius: var(--radius-small);
		background: var(--second-tint);
		font-size: var(--text-small);
		font-weight: 600;
	}

	.row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-3);
		min-height: 44px;
		margin: 0 -10px;
		padding: 6px 10px;
		border-radius: var(--radius);
		text-decoration: none;
		transition: background-color var(--dur-hover) var(--ease);
	}

	.row:hover {
		background: var(--second-tint);
		color: var(--ink);
	}

	.row :global(svg) {
		flex: none;
	}

	.text {
		display: grid;
	}

	.name {
		font-weight: 500;
	}

	.source {
		color: var(--ink-muted);
		font-size: var(--text-small);
	}

	.fine {
		padding-top: var(--space-3);
		border-top: var(--border);
		color: var(--ink-muted);
		font-size: var(--text-small);
	}

	.fine:first-child {
		padding-top: 0;
		border-top: 0;
	}

	@media (max-width: 639px) {
		.card {
			padding-inline: var(--space-4);
		}
	}
</style>
