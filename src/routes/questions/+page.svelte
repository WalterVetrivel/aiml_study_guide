<script lang="ts">
	import { SITE_NAME, type Unit } from '#lib/data/nav';
	import { questionsForUnit } from '#lib/questions/bank';
	import SampleNote from '#lib/components/questions/SampleNote.svelte';
	import UnitList from '#lib/components/pages/UnitList.svelte';

	const note = (unit: Unit) => `${questionsForUnit(unit.number).length} two-mark questions`;
</script>

<svelte:head>
	<title>Question bank | {SITE_NAME}</title>
	<meta
		name="description"
		content="Two-mark exam questions for each unit, with short sample answers to compare with your own."
	/>
</svelte:head>

<div class="page">
	<h1>Question bank</h1>
	<p class="lead">
		Two-mark (Part A) questions for each unit, with short sample answers. Each topic page also shows
		its own questions, after the key points. The 16-mark questions will be added later.
	</p>
	<SampleNote />
	<UnitList base="/questions" {note} />
</div>

<style>
	.page {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-5);
		padding: var(--space-4) 0 var(--space-6);
	}
</style>
