<script lang="ts">
	import { SITE_NAME } from '#lib/data/nav';
	import MasterQuiz from '#lib/components/quiz/MasterQuiz.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Master quiz | {SITE_NAME}</title>
	<meta
		name="description"
		content="Make a quiz from the units you choose, with 10, 20, 25, 30 or 50 questions, and see your score for each unit."
	/>
</svelte:head>

<div class="page">
	<h1>Master quiz</h1>
	<p class="lead">
		Choose your units and the number of questions. The questions and their options are in a new
		order each time. At the end, you see your score and the sections to read again. Your answers are
		not saved or sent anywhere.
	</p>
	<MasterQuiz counts={data.counts} />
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
</style>
