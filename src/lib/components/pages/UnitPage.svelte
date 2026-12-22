<script lang="ts">
	import { ArrowRight } from '@lucide/svelte';
	import { unitByNumber, topicsForUnit, topicPath, SITE_NAME } from '#lib/data/nav';
	import { href } from '#lib/paths';
	import FolderIcon from '#lib/components/ui/FolderIcon.svelte';
	import DisclaimerNote from '#lib/components/content/DisclaimerNote.svelte';
	import ConceptMap from './ConceptMap.svelte';

	let { number }: { number: number } = $props();
	const unit = $derived(unitByNumber(number));
	const topics = $derived(topicsForUnit(number));
	const readyCount = $derived(topics.filter((t) => t.status === 'ready').length);
</script>

<svelte:head>
	<title>Unit {unit.number}: {unit.title} | {SITE_NAME}</title>
	<meta name="description" content={unit.summary} />
</svelte:head>

<div class="unit-page {unit.accent}">
	<header class="hero">
		<FolderIcon size={120} mark={unit.number} open />
		<div>
			<p class="tag">Unit {unit.number}</p>
			<h1>{unit.title}</h1>
			<p class="summary">{unit.summary}</p>
		</div>
	</header>

	<DisclaimerNote />

	<section class="overview" aria-labelledby="overview">
		<h2 id="overview">Overview</h2>
		<p>{unit.overview}</p>
	</section>

	<section aria-labelledby="map">
		<h2 id="map">Topic map</h2>
		<p class="hint">
			Arrows point from a topic to the topics that build on it. Solid boxes are ready to read.
		</p>
		<ConceptMap {topics} label={`Concept map of Unit ${unit.number} topics`} />
	</section>

	<section aria-labelledby="topics">
		<h2 id="topics">Topics</h2>
		<p class="hint">{readyCount} of {topics.length} topics are ready. The rest are coming soon.</p>
		<ol class="topic-list">
			{#each topics as topic, i (topic.id)}
				{@const ready = topic.status === 'ready'}
				<li>
					{#if ready}
						<a class="row" href={href(topicPath(topic))}>
							<span class="index">{i + 1}</span>
							<span class="text">
								<span class="title">{topic.title}</span>
								<span class="desc">{topic.summary}</span>
							</span>
							<span class="tag filled">Ready</span>
							<ArrowRight size={20} aria-hidden="true" />
						</a>
					{:else}
						<div class="row planned">
							<span class="index">{i + 1}</span>
							<span class="text">
								<span class="title">{topic.title}</span>
								<span class="desc">{topic.summary}</span>
							</span>
							<span class="tag">Coming soon</span>
						</div>
					{/if}
				</li>
			{/each}
		</ol>
	</section>
</div>

<style>
	.unit-page {
		display: grid;
		gap: var(--space-6);
		padding-bottom: var(--space-6);
	}

	.hero {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: var(--space-5) var(--space-6);
		align-items: center;
		padding: var(--space-5) var(--space-6);
		border: var(--border);
		border-radius: var(--radius);
		background: var(--surface);
		box-shadow: var(--shadow-card);
	}

	.hero .tag {
		background: var(--accent);
	}

	h1 {
		font-size: var(--text-display);
		margin: var(--space-2) 0;
	}

	.summary {
		font-size: var(--text-sub);
	}

	section {
		display: grid;
		gap: var(--space-3);
	}

	.hint {
		color: var(--ink-muted);
		font-size: var(--text-small);
	}

	.topic-list {
		list-style: none;
		margin: 0;
		padding: 0;
		overflow: hidden;
		border: var(--border);
		border-radius: var(--radius);
		background: var(--surface);
		box-shadow: var(--shadow-card);
	}

	.topic-list li + li {
		border-top: var(--border-small);
	}

	.row {
		display: grid;
		grid-template-columns: 40px 1fr auto auto;
		gap: var(--space-4);
		align-items: center;
		padding: var(--space-3) var(--space-4);
		text-decoration: none;
	}

	a.row:focus-visible {
		outline-offset: -3px;
	}

	.row.planned .index {
		background: var(--surface-muted);
	}

	.row.planned {
		grid-template-columns: 40px 1fr auto;
		color: var(--ink-muted);
	}

	a.row:hover {
		background: var(--accent);
		color: var(--ink);
	}

	.index {
		display: grid;
		place-items: center;
		width: 36px;
		height: 36px;
		border-radius: var(--radius);
		background: var(--accent);
		color: var(--ink);
		font-weight: 600;
	}

	.text {
		display: grid;
	}

	.title {
		font-weight: 600;
		color: var(--ink);
	}

	.desc {
		font-size: var(--text-small);
	}

	@media (max-width: 639px) {
		.hero {
			grid-template-columns: 1fr;
		}
		h1 {
			font-size: var(--text-page);
		}
		.row,
		a.row:focus-visible {
			outline-offset: -3px;
		}

		.row.planned .index {
			background: var(--surface-muted);
		}

		.row.planned {
			grid-template-columns: 36px 1fr;
		}
		.row .tag,
		.row :global(svg) {
			grid-column: 2;
			justify-self: start;
		}
	}

	/* Long words such as "representation" must fit on the smallest phones */
	@media (max-width: 399px) {
		h1 {
			font-size: var(--text-section);
		}
	}
</style>
