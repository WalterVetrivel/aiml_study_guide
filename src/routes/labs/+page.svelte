<script lang="ts">
	import { FlaskConical } from '@lucide/svelte';
	import { SITE_NAME } from '#lib/data/nav';
</script>

<svelte:head>
	<title>Labs | {SITE_NAME}</title>
</svelte:head>

<div class="page">
	<h1>Labs</h1>
	<p class="lead">
		Step-by-step walkthroughs of the lab exercises. Each one explains the code line by line, shows
		the expected output, and links to the topic pages that teach the ideas behind it.
	</p>
	<div class="card empty">
		<FlaskConical size={32} aria-hidden="true" />
		<p class="tag">Coming soon</p>
		<p>The lab walkthroughs will be added after the topic pages.</p>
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
