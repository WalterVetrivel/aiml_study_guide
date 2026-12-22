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
	 * Optional "Further reading" and "Related videos" lists at the end of a topic
	 * page. Set them in the page frontmatter as `reading` and `videos`. Either may
	 * be missing; the section only appears when one has links.
	 */
	import { BookMarked, ExternalLink as LinkIcon, Video } from '@lucide/svelte';

	interface Props {
		reading?: ExternalLink[];
		videos?: ExternalLink[];
	}

	let { reading = [], videos = [] }: Props = $props();

	const safe = (links: ExternalLink[]) => links.filter((l) => l.url.startsWith('https://'));
	const lists = $derived(
		[
			{ id: 'further-reading', label: 'Further reading', icon: BookMarked, links: safe(reading) },
			{ id: 'related-videos', label: 'Related videos', icon: Video, links: safe(videos) }
		].filter((l) => l.links.length)
	);
</script>

{#each lists as list (list.id)}
	<section class="explore" aria-labelledby={list.id}>
		<h2 id={list.id} data-toc-group="explore">
			<list.icon size={24} aria-hidden="true" />
			{list.label}
		</h2>
		<ul>
			{#each list.links as link (link.url)}
				<li>
					<a href={link.url} target="_blank" rel="noopener noreferrer">
						<span class="text">
							<span class="title">{link.title}</span>
							{#if link.source}<span class="source">{link.source}</span>{/if}
							{#if link.note}<span class="note">{link.note}</span>{/if}
						</span>
						<LinkIcon size={18} aria-hidden="true" />
						<span class="visually-hidden">(opens in a new tab)</span>
					</a>
				</li>
			{/each}
		</ul>
	</section>
{/each}

<style>
	.explore {
		margin-top: var(--space-6);
	}

	h2 {
		display: flex;
		align-items: center;
		gap: var(--space-2);
	}

	ul {
		list-style: none;
		margin: 0;
		padding: 0;
		overflow: hidden;
		border: var(--border);
		border-radius: var(--radius);
		background: var(--surface);
		box-shadow: var(--shadow-card);
	}

	li + li {
		border-top: var(--border);
	}

	a {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-3);
		padding: var(--space-3) var(--space-4);
		text-decoration: none;
		color: inherit;
	}

	a:hover,
	a:focus-visible {
		background: var(--accent);
	}

	a:focus-visible {
		outline-offset: -3px;
	}

	a > :global(svg) {
		flex: none;
		color: var(--accent-ink);
	}

	.text {
		display: grid;
		gap: 2px;
	}

	.title {
		font-weight: 600;
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.source,
	.note {
		font-size: var(--text-small);
		color: var(--ink-muted);
	}
</style>
