<script lang="ts">
	import { SITE_NAME, type Unit } from '#lib/data/nav';
	import UnitList from '#lib/components/pages/UnitList.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Worked problems | {SITE_NAME}</title>
	<meta
		name="description"
		content="Worked problems for every unit, with the method, the derivation, the steps and the answer."
	/>
</svelte:head>

<div class="page">
	<h1>Worked problems</h1>
	<p class="lead">
		Solve the problems of each unit. Try a problem first, and then show its solution. Every solution
		has the method, the steps and the answer, and most have a figure.
	</p>
	<UnitList base="/problems" note={(unit: Unit) => `${data.counts[unit.number - 1]} problems`} />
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
