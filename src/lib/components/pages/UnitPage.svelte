<script lang="ts">
	import {
		ArrowRight,
		ChevronRight,
		FileQuestionMark,
		ListChecks,
		NotebookPen,
		ScrollText
	} from '@lucide/svelte';
	import { unitByNumber, topicsForUnit, topicPath, SITE_NAME } from '#lib/data/nav';
	import type { Section } from '#lib/search/sections';
	import { href } from '#lib/paths';
	import FolderIcon from '#lib/components/ui/FolderIcon.svelte';
	import DisclaimerNote from '#lib/components/content/DisclaimerNote.svelte';

	interface Props {
		number: number;
		/** Topic id to the sections of its page */
		sections: Record<string, Section[]>;
	}

	let { number, sections }: Props = $props();
	const unit = $derived(unitByNumber(number));
	const topics = $derived(topicsForUnit(number));

	/** Puts each sub-section under the section before it */
	function grouped(list: Section[]) {
		const groups: { section: Section; subs: Section[] }[] = [];
		for (const section of list) {
			const last = groups.at(-1);
			if (section.level === 3 && last) last.subs.push(section);
			else groups.push({ section, subs: [] });
		}
		return groups;
	}
</script>

<svelte:head>
	<title>Unit {unit.number}: {unit.title} | {SITE_NAME}</title>
	<meta name="description" content={unit.summary} />
</svelte:head>

<div class="unit-page {unit.accent}">
	<header class="hero">
		<FolderIcon size={88} mark={unit.number} open />
		<div>
			<p class="tag">Unit {unit.number}</p>
			<h1>{unit.title}</h1>
			<p class="syllabus">
				{#each unit.syllabus as part, i (i)}
					{i ? ' – ' : ''}{#if part.group}<strong>
							{part.group}{part.items.length ? ':' : ''}
						</strong>{part.items.length ? ' ' : ''}{/if}{part.items.join(' – ')}
				{/each}
			</p>
		</div>
	</header>

	<DisclaimerNote />

	<section class="overview" aria-labelledby="overview">
		<h2 id="overview">Overview</h2>
		<p>{unit.overview}</p>
		<div class="links">
			<a class="btn" href={href(`/revision/${unit.slug}`)}>
				<ScrollText size={18} aria-hidden="true" /> Revision sheet
			</a>
			<a class="btn" href={href(`/problems/${unit.slug}`)}>
				<NotebookPen size={18} aria-hidden="true" /> Worked problems
			</a>
			<a class="btn" href={href(`/questions/${unit.slug}`)}>
				<FileQuestionMark size={18} aria-hidden="true" /> Question bank
			</a>
			<a class="btn" href={href(`/quiz/${unit.slug}`)}>
				<ListChecks size={18} aria-hidden="true" /> Unit quiz
			</a>
		</div>
	</section>

	<section aria-labelledby="topics">
		<h2 id="topics">Topics</h2>
		<p class="hint">Open a topic to see its sections. Choose a section to go straight to it.</p>
		<ol class="topic-list">
			{#each topics as topic, i (topic.id)}
				{@const path = href(topicPath(topic))}
				<li>
					{#if topic.status === 'ready'}
						<details>
							<summary class="row">
								<ChevronRight size={20} aria-hidden="true" />
								<span class="index">{i + 1}</span>
								<span class="text">
									<span class="title">{topic.title}</span>
									<span class="desc">{topic.summary}</span>
								</span>
							</summary>
							<div class="panel">
								<a class="btn" href={path}>
									Read the whole topic<span class="visually-hidden">: {topic.title}</span>
									<ArrowRight size={18} aria-hidden="true" />
								</a>
								<ul class="sections">
									{#each grouped(sections[topic.id]) as { section, subs } (section.id)}
										<li>
											<a href={`${path}#${section.id}`}>{section.text}</a>
											{#if subs.length}
												<ul>
													{#each subs as sub (sub.id)}
														<li><a href={`${path}#${sub.id}`}>{sub.text}</a></li>
													{/each}
												</ul>
											{/if}
										</li>
									{/each}
								</ul>
							</div>
						</details>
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
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-6);
		padding-bottom: var(--space-6);
	}

	.hero {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		gap: var(--space-4) var(--space-6);
		align-items: center;
		padding: var(--space-5) var(--space-6);
		border: var(--border);
		border-radius: var(--radius-card);
		background: var(--surface);
		box-shadow: var(--shadow-card);
	}

	.hero .tag {
		background: var(--accent);
	}

	h1 {
		font-size: var(--text-section);
		margin: var(--space-2) 0;
	}

	.syllabus {
		max-width: 92ch;
	}

	section {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-3);
	}

	.links {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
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
		border-radius: var(--radius-card);
		background: var(--surface);
		box-shadow: var(--shadow-card);
	}

	.topic-list > li + li {
		border-top: var(--border-small);
	}

	.row {
		display: grid;
		grid-template-columns: 20px 36px minmax(0, 1fr);
		gap: var(--space-3);
		align-items: center;
		padding: var(--space-3) var(--space-4);
	}

	summary {
		list-style: none;
		cursor: pointer;
		transition: background-color var(--dur-hover) var(--ease);
	}

	summary::-webkit-details-marker {
		display: none;
	}

	summary:hover {
		background: var(--accent);
	}

	summary:focus-visible {
		outline-offset: -3px;
	}

	summary > :global(svg) {
		transition: transform var(--dur-step) var(--ease);
	}

	summary .index {
		transition: transform var(--dur-play) var(--spring);
	}

	summary:hover .index {
		transform: scale(calc(1 + 0.1 * var(--move)));
	}

	summary:hover > :global(svg) {
		transform: translateX(calc(3px * var(--move)));
	}

	details[open] > summary > :global(svg) {
		transform: rotate(90deg);
	}

	.row.planned {
		grid-template-columns: 36px minmax(0, 1fr) auto;
		color: var(--ink-muted);
	}

	.index {
		display: grid;
		place-items: center;
		width: 36px;
		height: 36px;
		border-radius: var(--radius);
		background: var(--accent-strong);
		color: var(--on-strong);
		font-weight: 600;
	}

	.row.planned .index {
		color: var(--ink);
		background: var(--surface-muted);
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

	/* Lines up with the topic title above it */
	.panel {
		display: grid;
		gap: var(--space-3);
		justify-items: start;
		padding: var(--space-3) var(--space-4) var(--space-5)
			calc(56px + var(--space-3) * 2 + var(--space-4));
	}

	.sections {
		list-style: none;
		width: 100%;
		margin: 0;
		padding: 0;
		columns: 2;
		column-gap: var(--space-6);
	}

	/* A section and its sub-sections stay in one column */
	.sections > li {
		break-inside: avoid;
		font-weight: 500;
	}

	.sections ul {
		list-style: none;
		margin: 0;
		padding: 0 0 0 var(--space-4);
		font-size: var(--text-small);
		font-weight: 400;
	}

	/* Tall enough to tap */
	.sections a {
		display: inline-block;
		padding: 4px 0;
	}

	@media (max-width: 639px) {
		.hero {
			grid-template-columns: minmax(0, 1fr);
			padding: var(--space-4);
		}

		.row {
			padding: var(--space-3);
		}

		.panel {
			padding: var(--space-3) var(--space-4) var(--space-4);
		}

		.sections {
			columns: 1;
		}
	}
</style>
