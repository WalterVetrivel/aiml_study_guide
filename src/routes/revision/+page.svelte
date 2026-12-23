<script lang="ts">
	import { Download } from '@lucide/svelte';
	import { SITE_NAME, topicsForUnit, type Unit } from '#lib/data/nav';
	import UnitList from '#lib/components/pages/UnitList.svelte';
	import { pdfPath } from '#lib/components/revision/pdf';
	import { href } from '#lib/paths';
</script>

<svelte:head>
	<title>Revision sheets | {SITE_NAME}</title>
	<meta
		name="description"
		content="One revision sheet for each unit, with the key points and formulas of every topic. Read it here, print it or download the PDF."
	/>
</svelte:head>

<div class="page">
	<h1>Revision sheets</h1>
	<p class="lead">
		There is one sheet for each unit. It has the key points and formulas of every topic. Read it
		here, print it, or download the PDF.
	</p>
	<UnitList base="/revision" note={(unit: Unit) => `${topicsForUnit(unit.number).length} topics`}>
		{#snippet extra(unit: Unit)}
			<a class="btn" href={href(pdfPath(unit.number))} download rel="external">
				<Download size={18} aria-hidden="true" /> Download PDF
				<span class="visually-hidden">of Unit {unit.number}</span>
			</a>
		{/snippet}
	</UnitList>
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
