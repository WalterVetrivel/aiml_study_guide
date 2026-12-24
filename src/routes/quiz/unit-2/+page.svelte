<script lang="ts">
	import QuizPage from '#lib/components/quiz/QuizPage.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<QuizPage counts={data.counts} unit={2} />
