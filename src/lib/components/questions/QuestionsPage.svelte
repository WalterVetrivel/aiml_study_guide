<script lang="ts">
	/** The two-mark questions of a unit, under the topic that teaches each one */
	import { onDestroy, type Component } from 'svelte';
	import { ChevronsDownUp, ChevronsUpDown } from '@lucide/svelte';
	import { SITE_NAME, topicsForUnit, unitByNumber } from '#lib/data/nav';
	import { answerFile, questionsForUnit } from '#lib/questions/bank';
	import UnitTabs from '#lib/components/pages/UnitTabs.svelte';
	import OnThisPage from '#lib/components/layout/OnThisPage.svelte';
	import { toc } from '#lib/components/layout/toc.svelte';
	import QuestionCard from './QuestionCard.svelte';
	import SampleNote from './SampleNote.svelte';

	interface Props {
		number: number;
		/** File path to the sample answer in it */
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
	/** A question with more than one topic is under its first one */
	const groups = $derived(
		topicsForUnit(number)
			.map((topic) => ({ topic, items: questions.filter((q) => q.topics[0].id === topic.id) }))
			.filter((group) => group.items.length)
	);

	let open = $state<Record<string, boolean>>({});
	const allOpen = $derived(questions.every((q) => open[q.id]));
	const toggleAll = () => {
		const show = !allOpen;
		open = Object.fromEntries(questions.map((q) => [q.id, show]));
	};

	let list: HTMLElement | undefined = $state();
	$effect(() => {
		if (list) toc.scan(list);
	});
	onDestroy(() => toc.clear());
</script>

<svelte:head>
	<title>Unit {number} question bank | {SITE_NAME}</title>
	<meta
		name="description"
		content={`${questions.length} two-mark questions with sample answers for Unit ${number}: ${unit.title}.`}
	/>
</svelte:head>

<div class="questions-page {unit.accent}">
	<UnitTabs base="/questions" current={number} label="Question bank" />

	<header>
		<p class="tag filled">{questions.length} two-mark questions</p>
		<h1>Unit {number}: {unit.title}</h1>
		<p>
			These are the Part A questions of the unit. Answer each one on paper first. Then open the
			sample answer and compare. A two-mark answer is short: at most about 10 handwritten lines on
			an A4 page.
		</p>
	</header>

	<SampleNote />

	<div class="layout">
		<div class="groups" bind:this={list}>
			<button type="button" class="btn" onclick={toggleAll}>
				{#if allOpen}
					<ChevronsDownUp size={18} aria-hidden="true" /> Hide all answers
				{:else}
					<ChevronsUpDown size={18} aria-hidden="true" /> Show all answers
				{/if}
			</button>
			{#each groups as { topic, items } (topic.id)}
				<section aria-labelledby={topic.slug}>
					<h2 id={topic.slug} data-toc-group="practise">{topic.title}</h2>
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
		display: grid;
		grid-template-columns: minmax(0, 1fr);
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

	.groups > .btn {
		justify-self: start;
	}

	section {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-3);
	}

	aside {
		position: sticky;
		top: calc(var(--topbar-height) + var(--space-4));
		max-height: calc(100dvh - var(--topbar-height) - var(--space-6));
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
