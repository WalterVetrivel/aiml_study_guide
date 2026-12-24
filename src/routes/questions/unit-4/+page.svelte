<script lang="ts">
	import type { Component } from 'svelte';
	import QuestionsPage from '#lib/components/questions/QuestionsPage.svelte';

	const answers = import.meta.glob<Component>('/src/lib/questions/unit-4/*.svx', {
		import: 'default',
		eager: true
	});
</script>

<QuestionsPage number={4} {answers} />
