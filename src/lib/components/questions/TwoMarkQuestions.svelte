<script lang="ts">
	/**
	 * The two-mark questions of a topic, after its key points. The questions and
	 * their answers come from the +layout.ts of the unit.
	 */
	import { page } from '$app/state';
	import { ArrowRight, FileQuestionMark } from '@lucide/svelte';
	import { topicPath, topics, unitByNumber } from '#lib/data/nav';
	import { href } from '#lib/paths';
	import QuestionCard from './QuestionCard.svelte';
	import SampleNote from './SampleNote.svelte';

	const topic = $derived(topics.find((t) => topicPath(t) === page.route.id));
	const items = $derived(page.data.twoMarks ?? []);
</script>

{#if topic}
	{@const unit = unitByNumber(topic.unit)}
	<section aria-labelledby="two-mark-questions">
		<h2 id="two-mark-questions" data-toc-group="revise">
			<FileQuestionMark size={24} aria-hidden="true" /> Two-mark questions
		</h2>
		<p>Answer each question on paper first. Then open the sample answer and compare.</p>
		<SampleNote />
		<div class="list">
			{#each items as item (item.id)}
				<QuestionCard {item} topicId={topic.id} />
			{/each}
		</div>
		<a class="btn" href={href(`/questions/${unit.slug}`)}>
			All two-mark questions of Unit {unit.number}
			<ArrowRight size={18} aria-hidden="true" />
		</a>
	</section>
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
		color: var(--second-ink);
	}

	.list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-3);
	}
</style>
