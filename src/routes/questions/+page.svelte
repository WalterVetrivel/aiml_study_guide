<script lang="ts">
	import { FileQuestionMark } from '@lucide/svelte';
	import { SITE_NAME } from '#lib/data/nav';
</script>

<svelte:head>
	<title>Question bank | {SITE_NAME}</title>
</svelte:head>

<div class="page">
	<h1>Question bank</h1>
	<p class="lead">
		Exam questions for every unit. Part A has 2-mark questions with model answers. Part B has
		16-mark questions with answer outlines that show what to write, how much, and where to learn it.
	</p>
	<div class="card empty">
		<FileQuestionMark size={32} aria-hidden="true" />
		<p class="tag">Coming soon</p>
		<p>The question bank will be added after the topic pages.</p>
	</div>
</div>

<style>
	.page {
		display: grid;
		gap: var(--space-5);
		padding: var(--space-4) 0 var(--space-6);
	}

	.empty {
		padding: var(--space-5);
		display: grid;
		gap: var(--space-2);
		justify-items: start;
	}
</style>
