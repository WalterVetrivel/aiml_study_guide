<script lang="ts">
	import { SITE_NAME, type Unit } from '#lib/data/nav';
	import { isLong, questionsForUnit } from '#lib/questions/bank';
	import SampleWarning from '#lib/components/questions/SampleWarning.svelte';
	import UnitList from '#lib/components/pages/UnitList.svelte';

	const note = (unit: Unit) => {
		const questions = questionsForUnit(unit.number);
		const long = questions.filter((q) => isLong(q.id)).length;
		return `Part A questions: ${questions.length - long}. Part B questions: ${long}.`;
	};
</script>

<svelte:head>
	<title>Question bank | {SITE_NAME}</title>
	<meta
		name="description"
		content="Exam questions for each unit: Part A questions with sample answers, and Part B questions with sample outlines."
	/>
</svelte:head>

<div class="page">
	<h1>Question bank</h1>
	<p class="lead">
		Exam questions for each unit. Part A questions are short, and have a sample answer. Part B
		questions are long, and have a sample outline. Each topic page also shows its own questions,
		after the key points.
	</p>
	<SampleWarning sticky />
	<UnitList base="/questions" {note} />
</div>

<style>
	.page {
		/* Not a grid, because the warning could not stay on screen in its own row */
		display: flex;
		flex-direction: column;
		gap: var(--space-5);
		padding: var(--space-4) 0 var(--space-6);
	}
</style>
