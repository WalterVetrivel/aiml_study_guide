<script lang="ts">
	/** The exam questions of a unit, under the topic that teaches each one or by part */
	import { onDestroy, tick, type Component } from 'svelte';
	import { BookOpen, ListOrdered } from '@lucide/svelte';
	import { SITE_NAME, topicsForUnit, unitByNumber } from '#lib/data/nav';
	import { answerFile, partOf, questionsForUnit, type AnsweredQuestion } from '#lib/questions/bank';
	import UnitTabs from '#lib/components/pages/UnitTabs.svelte';
	import OnThisPage from '#lib/components/layout/OnThisPage.svelte';
	import { toc } from '#lib/components/layout/toc.svelte';
	import OptionGroup from '#lib/components/ui/OptionGroup.svelte';
	import { ui } from '#lib/stores/ui.svelte';
	import QuestionCard from './QuestionCard.svelte';
	import SampleWarning from './SampleWarning.svelte';

	interface Props {
		number: number;
		/** File path to the sample answer or outline in it */
		answers: Record<string, Component>;
	}

	let { number, answers }: Props = $props();
	const unit = $derived(unitByNumber(number));
	const questions = $derived(
		questionsForUnit(number).map((q) => ({
			...q,
			Body: answers[`/src/lib/questions/${answerFile(q.id)}`]
		}))
	);
	const parts = $derived(
		(['a', 'b'] as const).map((part) => ({
			id: `part-${part}`,
			title: `Part ${part.toUpperCase()} questions`,
			items: questions.filter((q) => partOf(q.id) === part)
		}))
	);

	let grouping = $state<'topic' | 'part'>('topic');
	/** By topic, a question with more than one topic is under its first one */
	const topics = $derived(
		topicsForUnit(number)
			.map(({ id, slug, title }) => ({
				id: slug,
				title,
				parts: parts
					.map((part) => ({ ...part, items: part.items.filter((q) => q.topics[0].id === id) }))
					.filter((part) => part.items.length)
			}))
			.filter((topic) => topic.parts.length)
	);

	let list: HTMLElement | undefined = $state();
	let bar: HTMLElement | undefined = $state();
	let open = $state<Record<string, boolean>>({});
	const allOpen = $derived(questions.every((q) => open[q.id]));

	/** Changes the list, and keeps the question that the reader is at in its place */
	const keepPlace = async (change: () => void) => {
		const cards = Array.from(list?.querySelectorAll('details') ?? []);
		const top = bar?.getBoundingClientRect().bottom ?? 0;
		// Above the questions, the page does not have to move
		const reading = cards[0]?.getBoundingClientRect().top < top;
		const current = cards.find((card) => card.getBoundingClientRect().bottom > top + 24);
		const before = current?.getBoundingClientRect().top ?? 0;
		change();
		await tick();
		// The other grouping has the same question in a new card
		const now = current && document.getElementById(current.id)?.getBoundingClientRect().top;
		if (reading && now !== undefined) scrollBy({ top: now - before, behavior: 'instant' });
	};

	const toggleAll = () => {
		const show = !allOpen;
		void keepPlace(() => (open = Object.fromEntries(questions.map((q) => [q.id, show]))));
	};

	// The button is next to "Back to top", in FloatingControls
	$effect(() => {
		ui.showAll = { open: allOpen, toggle: toggleAll };
	});

	$effect(() => {
		if (list && grouping && topics) toc.scan(list);
	});
	onDestroy(() => {
		ui.showAll = undefined;
		toc.clear();
	});
</script>

<svelte:head>
	<title>Unit {number} question bank | {SITE_NAME}</title>
	<meta
		name="description"
		content={`${parts[0].items.length} Part A questions with sample answers and ${parts[1].items.length} Part B questions with sample outlines for Unit ${number}: ${unit.title}.`}
	/>
</svelte:head>

<div class="questions-page {unit.accent}">
	<UnitTabs base="/questions" current={number} label="Question bank" />

	<header>
		<p class="counts">
			{#each parts as part (part.id)}
				<span class="tag filled {part.id}">{part.title}: {part.items.length}</span>
			{/each}
		</p>
		<h1>Unit {number}: {unit.title}</h1>
		<p>
			Answer each question on paper first. Then open the sample and compare. A Part A answer is at
			most about 10 handwritten lines on an A4 page. A Part B answer can be about 5 pages.
		</p>
	</header>

	<SampleWarning sticky />

	<div class="layout">
		<div class="groups" bind:this={list}>
			<div class="grouping" bind:this={bar}>
				<span aria-hidden="true">Group by</span>
				<OptionGroup
					legend="Group by"
					options={[
						{ value: 'topic', label: 'Topic', icon: BookOpen },
						{ value: 'part', label: 'Part A and Part B', icon: ListOrdered }
					]}
					value={grouping}
					onchange={(value: 'topic' | 'part') => void keepPlace(() => (grouping = value))}
				/>
			</div>
			{#if grouping === 'topic'}
				{#each topics as topic (topic.id)}
					<section aria-labelledby={topic.id}>
						<h2 id={topic.id} data-toc-group="practise">{topic.title}</h2>
						{#each topic.parts as part (part.id)}
							<h3 class={part.id}>{part.title}</h3>
							{@render cards(part.items, 'h4')}
						{/each}
					</section>
				{/each}
			{:else}
				{#each parts as part (part.id)}
					<section class={part.id} aria-labelledby={part.id}>
						<h2 id={part.id} data-toc-group="practise">{part.title}</h2>
						{@render cards(part.items, 'h3')}
					</section>
				{/each}
			{/if}
		</div>
		<aside><OnThisPage /></aside>
	</div>
</div>

{#snippet cards(items: AnsweredQuestion[], heading: 'h3' | 'h4')}
	{#each items as item (item.id)}
		<QuestionCard
			{item}
			{heading}
			bind:open={() => open[item.id] ?? false, (value) => (open[item.id] = value)}
		/>
	{/each}
{/snippet}

<style>
	.questions-page {
		/* Below the top bar and the warning, with a gap above each */
		--below-warning: calc(var(--topbar-height) + var(--warning-height, 44px) + 2 * var(--space-2));
		/* Not a grid, because the warning could not stay on screen in its own row */
		display: flex;
		flex-direction: column;
		gap: var(--space-5);
		padding-bottom: var(--space-6);
	}

	header {
		padding: var(--space-5);
		border: var(--border-card);
		border-radius: var(--radius);
		background: var(--surface);
	}

	header > p:last-child {
		max-width: var(--measure);
	}

	.counts {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}

	h1 {
		margin: var(--space-2) 0;
		font-size: var(--text-section);
	}

	h2 {
		font-size: var(--text-section);
	}

	h3 {
		margin-top: var(--space-2);
		color: var(--accent-ink);
		font-size: var(--text-body);
	}

	section > h2 + h3 {
		margin-top: 0;
	}

	section:is(.part-a, .part-b) > h2 {
		color: var(--accent-ink);
	}

	.layout {
		display: grid;
		grid-template-columns: minmax(0, 1fr) var(--rightnav-width);
		gap: var(--space-6);
		align-items: start;
	}

	/* Not a grid, so that the bar can stay on screen */
	.groups {
		display: flex;
		flex-direction: column;
		gap: var(--space-6);
	}

	.grouping {
		position: sticky;
		top: var(--below-warning);
		z-index: 4;
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2) var(--space-3);
		align-items: center;
		padding: var(--space-2) var(--space-3);
		border: var(--border-card);
		border-radius: var(--radius);
		background: var(--surface);
		/* Page colour below it, so it does not run into the cards that scroll past */
		box-shadow: 0 var(--space-2) var(--paper);
		font-weight: 600;
	}

	/* Hides the questions that scroll past between the warning and the bar */
	.grouping::before {
		content: '';
		position: absolute;
		inset: calc(-1 * var(--space-2)) -4px auto;
		height: var(--space-2);
		background: var(--paper);
	}

	/* Cards have a border in high contrast, which must stay in view */
	@media (forced-colors: active) {
		.grouping::before {
			translate: 0 -1px;
		}
	}

	/* A link to a question must not leave it behind the bar */
	:global(html:has(.grouping)) {
		--bar-height: 66px;
	}

	section {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-3);
	}

	aside {
		position: sticky;
		top: calc(var(--below-warning) + var(--space-2));
		max-height: calc(100dvh - var(--below-warning) - var(--space-6));
		overflow-y: auto;
		scrollbar-width: thin;
		padding: var(--space-1);
	}

	@media (max-width: 1239px) {
		.layout {
			grid-template-columns: minmax(0, 1fr);
		}

		aside {
			display: none;
		}
	}

	/* The two options say enough, and the bar stays on one line */
	@media (max-width: 479px) {
		.grouping > span {
			display: none;
		}
	}

	/* On a phone held sideways, the questions need the room */
	@media (max-height: 499px) {
		.grouping {
			position: static;
		}

		:global(html:has(.grouping)) {
			--bar-height: 0px;
		}
	}
</style>
