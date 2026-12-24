<script lang="ts">
	import { SITE_NAME, type Unit } from '#lib/data/nav';
	import { isLong, questionsForUnit } from '#lib/questions/bank';
	import SampleWarning from '#lib/components/questions/SampleWarning.svelte';
	import UnitList from '#lib/components/pages/UnitList.svelte';

	const note = (unit: Unit) => {
		const questions = questionsForUnit(unit.number);
		const long = questions.filter((q) => isLong(q.id)).length;
		return `Two-mark questions: ${questions.length - long}. 16-mark questions: ${long}.`;
	};
</script>

<svelte:head>
	<title>Question bank | {SITE_NAME}</title>
	<meta
		name="description"
		content="Exam questions for each unit: two-mark questions with sample answers, and 16-mark questions with sample outlines."
	/>
</svelte:head>

<div class="page">
	<h1>Question bank</h1>
	<p class="lead">
		Exam questions for each unit. The two-mark (Part A) questions have a short sample answer, and
		the 16-mark (Part B) questions have a sample outline. Each topic page also shows its own
		questions, after the key points.
	</p>
	<SampleWarning sticky />
	<UnitList base="/questions" {note} />
</div>

<style>
	.page {
		--warning-gap: var(--space-5);
		/* Not a grid, because the warning could not stay on screen in its own row */
		display: flex;
		flex-direction: column;
		gap: var(--space-5);
		padding: var(--space-4) 0 var(--space-6);
	}
</style>
