<script lang="ts">
	/** The links at the top of a lab page: the notebook, its data and the topics behind it */
	import { BookOpen, ExternalLink, FileCode, FileSpreadsheet } from '@lucide/svelte';
	import { topicPath } from '#lib/data/nav';
	import { datasetUrl, labTopics, notebookUrl, type Lab } from '#lib/data/labs';
	import { href } from '#lib/paths';

	let { lab }: { lab: Lab } = $props();
	const topics = $derived(labTopics(lab));
</script>

<div class="source">
	<a class="btn primary" href={notebookUrl(lab)} target="_blank" rel="noopener noreferrer">
		<FileCode size={18} aria-hidden="true" />
		Source code on GitHub
		<ExternalLink size={16} aria-hidden="true" />
		<span class="visually-hidden">(opens in a new tab)</span>
	</a>
	{#each lab.datasets as file (file)}
		<a class="btn" href={datasetUrl(file)} target="_blank" rel="noopener noreferrer">
			<FileSpreadsheet size={18} aria-hidden="true" />
			{file}
			<ExternalLink size={16} aria-hidden="true" />
			<span class="visually-hidden">(dataset, opens in a new tab)</span>
		</a>
	{/each}
</div>
<p class="learn">
	<BookOpen size={16} aria-hidden="true" />
	<span>
		Learn the theory first:
		{#each topics as topic, i (topic.id)}{i ? ', ' : ''}<a href={href(topicPath(topic))}>
				{topic.title}
			</a>{/each}
	</span>
</p>

<style>
	.source {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2) var(--space-3);
	}

	.learn {
		display: flex;
		align-items: baseline;
		gap: var(--space-2);
		font-size: var(--text-small);
	}

	.learn :global(svg) {
		flex: none;
		translate: 0 3px;
		color: var(--accent-ink);
	}
</style>
