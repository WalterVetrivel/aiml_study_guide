<script lang="ts">
	/**
	 * The exam questions of a topic, after its key points: Part A questions with
	 * sample answers, then Part B questions with sample outlines. They come from
	 * the +layout.ts of the unit.
	 */
	import { page } from '$app/state';
	import { ArrowRight, FilePenLine, FileQuestionMark } from '@lucide/svelte';
	import { topicPath, topics, unitByNumber } from '#lib/data/nav';
	import { href } from '#lib/paths';
	import { isLong } from '#lib/questions/bank';
	import QuestionCard from './QuestionCard.svelte';
	import SampleWarning from './SampleWarning.svelte';

	const topic = $derived(topics.find((t) => topicPath(t) === page.route.id));
	const questions = $derived(page.data.examQuestions ?? []);
	const groups = $derived(
		[
			{
				id: 'part-a-questions',
				title: 'Part A questions',
				part: 'part-a',
				icon: FileQuestionMark,
				text: 'Answer each question on paper first. Then open the sample answer and compare.',
				items: questions.filter((q) => !isLong(q.id))
			},
			{
				id: 'part-b-questions',
				title: 'Part B questions',
				part: 'part-b',
				icon: FilePenLine,
				text: 'Plan your own answer first. Then open the sample outline and compare. It is a sample only. A full answer can be about 5 pages, and it must answer the actual question.',
				items: questions.filter((q) => isLong(q.id))
			}
		].filter((group) => group.items.length)
	);
</script>

{#if topic}
	{@const unit = unitByNumber(topic.unit)}
	{#each groups as group, i (group.id)}
		<section class={group.part} aria-labelledby={group.id}>
			<h2 id={group.id} data-toc-group="revise">
				<group.icon size={24} aria-hidden="true" />
				{group.title}
			</h2>
			<p>{group.text}</p>
			{#if i === 0}<SampleWarning />{/if}
			<div class="list">
				{#each group.items as item (item.id)}
					<QuestionCard {item} topicId={topic.id} />
				{/each}
			</div>
			{#if i === groups.length - 1}
				<a class="btn" href={href(`/questions/${unit.slug}`)}>
					All exam questions of Unit {unit.number}
					<ArrowRight size={18} aria-hidden="true" />
				</a>
			{/if}
		</section>
	{/each}
{/if}

<style>
	section {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-4);
		justify-items: start;
		margin-top: var(--space-7);
	}

	section > :global(*:not(.btn)) {
		width: 100%;
	}

	h2 {
		display: flex;
		align-items: center;
		gap: 10px;
		margin: 0;
	}

	h2 :global(svg) {
		flex: none;
		color: var(--accent-ink);
	}

	.list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-3);
	}
</style>
