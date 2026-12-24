<script lang="ts">
	/** One question, in the colour of its part. The sample answer or outline stays closed until the reader asks for it. */
	import { page } from '$app/state';
	import { BookOpen, ChevronRight } from '@lucide/svelte';
	import { topicById, topicPath } from '#lib/data/nav';
	import { isLong, partOf, questionNumber, type AnsweredQuestion } from '#lib/questions/bank';
	import { href } from '#lib/paths';

	interface Props {
		item: AnsweredQuestion;
		open?: boolean;
		/** The topic of the page, when the question is on a topic page */
		topicId?: string;
		/** The level of the question under the headings of the page */
		heading?: 'h3' | 'h4';
	}

	let { item, open = $bindable(false), topicId, heading = 'h3' }: Props = $props();

	const long = $derived(isLong(item.id));
	const numerals = ['i', 'ii', 'iii', 'iv', 'v', 'vi'];

	const links = $derived(
		item.topics
			.filter(({ id }) => !topicId || id === topicId)
			.map(({ id, section }) => {
				const topic = topicById(id)!;
				return { id, title: topic.title, path: `${topicPath(topic)}#${section}` };
			})
	);

	// A link to a question opens it
	$effect(() => {
		if (page.url.hash === `#${item.id}`) open = true;
	});
</script>

<details id={item.id} class="card part-{partOf(item.id)}" class:long bind:open>
	<summary>
		<ChevronRight size={20} aria-hidden="true" />
		<span class="number">{questionNumber(item.id)}</span>
		<svelte:element this={heading} class="question">{item.question}</svelte:element>
		{#if item.parts}
			<span class="parts">
				{#each item.parts as part, i (part)}
					<span>({numerals[i]})</span> <span>{part}</span>
				{/each}
			</span>
		{/if}
	</summary>
	<div class="panel">
		<p class="tag filled">{long ? 'Sample outline for up to about 5 pages' : 'Sample answer'}</p>
		{#if long}
			<p>
				This is a plan, not a full answer. <strong>
					Read the question in your exam carefully, and answer what it asks.
				</strong>
			</p>
		{/if}
		<div class="prose answer" class:outline={long}><item.Body /></div>
		<p class="learn">
			<BookOpen size={16} aria-hidden="true" />
			<span>
				{topicId ? 'Check it with' : 'Learn it in'}
				{#each links as link, i (link.id)}
					{i ? ' and ' : ''}<a href={href(link.path)}>
						{topicId ? 'the section on this page' : link.title}
					</a>{/each}
			</span>
		</p>
	</div>
</details>

<style>
	details {
		overflow: hidden;
	}

	summary {
		display: grid;
		grid-template-columns: 20px auto minmax(0, 1fr);
		gap: var(--space-1) var(--space-3);
		align-items: center;
		min-height: 52px;
		padding: var(--space-3) var(--space-4);
		list-style: none;
		cursor: pointer;
		transition: background-color var(--dur-hover) var(--ease);
	}

	summary::-webkit-details-marker {
		display: none;
	}

	summary:hover,
	details[open] > summary {
		background: var(--accent);
	}

	summary:focus-visible {
		outline-offset: -3px;
	}

	summary > :global(svg) {
		transition: transform var(--dur-step) var(--ease);
	}

	details[open] > summary > :global(svg) {
		transform: rotate(90deg);
	}

	.long > summary {
		align-items: start;
	}

	.parts {
		grid-column: 3;
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		gap: var(--space-1) var(--space-2);
	}

	.number {
		min-width: 48px;
		padding: 2px var(--space-2);
		border-radius: var(--radius-small);
		background: var(--accent-strong);
		color: var(--on-strong);
		font-weight: 600;
		text-align: center;
	}

	.question {
		margin: 0;
		font-family: var(--font-sans);
		font-size: var(--text-body);
		font-weight: 600;
		line-height: 1.4;
		text-wrap: pretty;
	}

	.panel {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-3);
		justify-items: start;
		padding: var(--space-4) var(--space-5) var(--space-4);
	}

	.answer {
		width: 100%;
	}

	.answer > :global(* + *) {
		margin-top: var(--space-3);
	}

	.answer > :global(:first-child) {
		margin-top: 0;
	}

	.outline > :global(* + *) {
		margin-top: var(--space-4);
	}

	.learn {
		display: flex;
		align-items: baseline;
		gap: var(--space-2);
		width: 100%;
		padding-top: var(--space-3);
		border-top: var(--border);
		color: var(--ink-muted);
		font-size: var(--text-small);
	}

	.learn :global(svg) {
		flex: none;
		align-self: center;
	}

	@media (max-width: 639px) {
		summary {
			align-items: start;
			padding: var(--space-3);
		}

		.panel {
			padding: var(--space-4);
		}
	}
</style>
