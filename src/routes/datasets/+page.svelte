<script lang="ts">
	import { SITE_NAME } from '#lib/data/nav';
</script>

<svelte:head>
	<title>Datasets | {SITE_NAME}</title>
</svelte:head>

<div class="datasets">
	<h1>Datasets</h1>
	<p class="lead">
		The machine learning charts on this site use small practice datasets. They are made up, so you
		can explore them freely. Each one will be described here with a preview and a CSV download.
	</p>
	<div class="card empty">
		<p class="tag">Coming soon</p>
		<p>The datasets are added together with the machine learning topic pages.</p>
	</div>
</div>

<style>
	.datasets {
		display: grid;
		gap: var(--space-5);
		padding: var(--space-4) 0 var(--space-6);
	}

	.lead {
		max-width: var(--measure);
	}

	.empty {
		padding: var(--space-5);
		display: grid;
		gap: var(--space-2);
		justify-items: start;
	}
</style>
