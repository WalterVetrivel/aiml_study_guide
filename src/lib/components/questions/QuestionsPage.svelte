<script lang="ts">
	/** The exam questions of a unit, under the topic that teaches each one or by part */
	import { onDestroy, tick, type Component } from 'svelte';
	import { BookOpen, ListOrdered } from '@lucide/svelte';
	import { SITE_NAME, topicsForUnit, unitByNumber } from '#lib/data/nav';
	import { answerFile, isLong, partOf, questionsForUnit } from '#lib/questions/bank';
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
	const longCount = $derived(questions.filter((q) => isLong(q.id)).length);
	const shortCount = $derived(questions.length - longCount);

	let grouping = $state<'topic' | 'part'>('topic');
	const parts = [
		{ id: 'part-a', title: 'Part A: two-mark questions', part: 'a' },
		{ id: 'part-b', title: 'Part B: 16-mark questions', part: 'b' },
		{ id: 'important-problems', title: 'Important problems (16 marks)', part: 'p' }
	];
	/** By topic, a question with more than one topic is under its first one */
	const groups = $derived(
		(grouping === 'topic'
			? topicsForUnit(number).map((topic) => ({
					id: topic.slug,
					title: topic.title,
					items: questions.filter((q) => q.topics[0].id === topic.id)
				}))
			: parts.map(({ id, title, part }) => ({
					id,
					title,
					items: questions.filter((q) => partOf(q.id) === part)
				}))
		).filter((group) => group.items.length)
	);

	let list: HTMLElement | undefined = $state();
	let open = $state<Record<string, boolean>>({});
	const allOpen = $derived(questions.every((q) => open[q.id]));

	/** Shows or hides everything, and keeps the question that the reader is at in its place */
	const toggleAll = async () => {
		const cards = Array.from(list?.querySelectorAll('details') ?? []);
		const current = cards.find((card) => card.getBoundingClientRect().bottom > innerHeight * 0.2);
		const before = current?.getBoundingClientRect().top ?? 0;
		const show = !allOpen;
		open = Object.fromEntries(questions.map((q) => [q.id, show]));
		await tick();
		if (current && before < innerHeight)
			scrollBy({ top: current.getBoundingClientRect().top - before, behavior: 'instant' });
	};

	// The button is next to "Back to top", in FloatingControls
	$effect(() => {
		ui.showAll = { open: allOpen, toggle: () => void toggleAll() };
	});

	$effect(() => {
		if (list && groups) toc.scan(list);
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
		content={`${shortCount} two-mark questions with sample answers and ${longCount} 16-mark questions with sample outlines for Unit ${number}: ${unit.title}.`}
	/>
</svelte:head>

<div class="questions-page {unit.accent}">
	<UnitTabs base="/questions" current={number} label="Question bank" />

	<header>
		<p class="counts">
			<span class="tag filled">Two-mark questions: {shortCount}</span>
			<span class="tag filled">16-mark questions: {longCount}</span>
		</p>
		<h1>Unit {number}: {unit.title}</h1>
		<p>
			Answer each question on paper first. Then open the sample and compare. A two-mark answer is at
			most about 10 handwritten lines on an A4 page. A 16-mark answer is about 5 pages.
		</p>
	</header>

	<SampleWarning sticky />

	<div class="layout">
		<div class="groups" bind:this={list}>
			<div class="grouping">
				<span aria-hidden="true">Group by</span>
				<OptionGroup
					legend="Group by"
					options={[
						{ value: 'topic', label: 'Topic', icon: BookOpen },
						{ value: 'part', label: 'Part A and Part B', icon: ListOrdered }
					]}
					value={grouping}
					onchange={(value: 'topic' | 'part') => (grouping = value)}
				/>
			</div>
			{#each groups as { id, title, items } (id)}
				<section aria-labelledby={id}>
					<h2 {id} data-toc-group="practise">{title}</h2>
					{#each items as item (item.id)}
						<QuestionCard
							{item}
							bind:open={() => open[item.id] ?? false, (value) => (open[item.id] = value)}
						/>
					{/each}
				</section>
			{/each}
		</div>
		<aside><OnThisPage /></aside>
	</div>
</div>

<style>
	.questions-page {
		--sticky-height: 68px;
		--warning-gap: var(--space-5);
		/* Not a grid, because the warning could not stay on screen in its own row */
		display: flex;
		flex-direction: column;
		gap: var(--space-5);
		padding-bottom: var(--space-6);
	}

	header {
		padding: var(--space-5);
		border: var(--border);
		border-radius: var(--radius-card);
		background: var(--surface);
		box-shadow: var(--shadow-card);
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
		font-size: var(--text-sub);
	}

	.layout {
		display: grid;
		grid-template-columns: minmax(0, 1fr) var(--rightnav-width);
		gap: var(--space-6);
		align-items: start;
	}

	.groups {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-6);
	}

	.grouping {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2) var(--space-3);
		align-items: center;
		font-weight: 600;
	}

	section {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-3);
	}

	aside {
		position: sticky;
		top: calc(var(--topbar-height) + var(--sticky-height));
		max-height: calc(100dvh - var(--topbar-height) - var(--sticky-height) - var(--space-6));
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
</style>
