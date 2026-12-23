<script lang="ts">
	import type { Component } from 'svelte';
	import ProblemsPage from '#lib/components/problems/ProblemsPage.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const bodies = import.meta.glob<Component>('/src/lib/examples/unit-2/*.svx', {
		import: 'default',
		eager: true
	});
</script>

<ProblemsPage number={2} groups={data.groups} {bodies} />
