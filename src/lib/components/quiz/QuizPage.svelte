<script lang="ts">
	/** The page of a unit quiz, or of the custom quiz when no unit is given */
	import { NotebookPen, ScrollText } from '@lucide/svelte';
	import { SITE_NAME, unitByNumber } from '#lib/data/nav';
	import { attempts } from '#lib/stores/attempts.svelte';
	import { href } from '#lib/paths';
	import SignInPrompt from '#lib/components/student/SignInPrompt.svelte';
	import PastAttempts from './PastAttempts.svelte';
	import QuizMaker from './QuizMaker.svelte';

	let { counts, unit: number }: { counts: number[]; unit?: number } = $props();

	const unit = $derived(number ? unitByNumber(number) : undefined);
	const past = $derived(attempts.of(unit?.slug ?? 'custom'));
</script>

<svelte:head>
	<title>{unit ? `Unit ${unit.number} quiz` : 'Custom quiz'} | {SITE_NAME}</title>
	<meta
		name="description"
		content={unit
			? `A quiz on ${unit.title} with 10, 20 or 50 questions.`
			: 'Make a quiz from the units you choose, with 10, 20, 50 or 100 questions.'}
	/>
</svelte:head>

<div class="page {unit?.accent ?? ''}">
	{#if unit}
		<h1>Unit {unit.number} quiz: {unit.title}</h1>
		<p class="lead">
			Choose the number of questions. They come from all the topics of the unit, in a new order each
			time. At the end, you see your score and the sections to read again.
		</p>
	{:else}
		<h1>Custom quiz</h1>
		<p class="lead">
			Choose your units and the number of questions. At the end, you see your score for each unit
			and the sections to read again.
		</p>
	{/if}

	<SignInPrompt />

	<QuizMaker {counts} unit={number} />

	{#if past.length}
		<section aria-labelledby="attempts">
			<h2 id="attempts">Your attempts</h2>
			<PastAttempts list={past} named={!unit} />
		</section>
	{/if}

	{#if unit}
		<section aria-labelledby="revise">
			<h2 id="revise">Revise first</h2>
			<div class="links">
				<a class="btn" href={href(`/revision/${unit.slug}`)}>
					<ScrollText size={18} aria-hidden="true" /> Revision sheet
				</a>
				<a class="btn" href={href(`/problems/${unit.slug}`)}>
					<NotebookPen size={18} aria-hidden="true" /> Worked problems
				</a>
			</div>
		</section>
	{/if}
</div>

<style>
	.page {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-5);
		padding: var(--space-4) 0 var(--space-6);
	}

	.lead {
		max-width: var(--measure);
	}

	section {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-3);
		justify-items: start;
		margin-top: var(--space-3);
	}

	.links {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}
</style>
