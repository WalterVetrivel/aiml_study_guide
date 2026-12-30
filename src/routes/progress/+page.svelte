<script lang="ts">
	/** What the reader has done in the guide: topics cleared, achievements, and pages visited */
	import { Trash2, X } from '@lucide/svelte';
	import AchievementCount from '#lib/components/progress/AchievementCount.svelte';
	import AchievementGrid from '#lib/components/progress/AchievementGrid.svelte';
	import ClearHelp from '#lib/components/progress/ClearHelp.svelte';
	import FloorPlan from '#lib/components/progress/FloorPlan.svelte';
	import ProgressPanel from '#lib/components/progress/ProgressPanel.svelte';
	import UnitProgress from '#lib/components/progress/UnitProgress.svelte';
	import { SITE_NAME } from '#lib/data/nav';
	import { sitePages } from '#lib/data/sitePages';
	import { study } from '#lib/stores/study.svelte';

	let asking = $state(false);
	const spotless = $derived(study.visited.size === sitePages.length);
</script>

<svelte:head>
	<title>Your progress | {SITE_NAME}</title>
	<meta
		name="description"
		content="The topics you have cleared, your achievements and the pages you have visited."
	/>
</svelte:head>

<div class="page">
	<ProgressPanel><h1>Your progress</h1></ProgressPanel>

	<section aria-labelledby="topics">
		<div class="title">
			<h2 id="topics">Topics</h2>
			<ClearHelp />
		</div>
		<UnitProgress />
	</section>

	<section aria-labelledby="achievements">
		<h2 id="achievements">Achievements</h2>
		<AchievementCount />
		<div><AchievementGrid /></div>
	</section>

	<section aria-labelledby="pages">
		<h2 id="pages">Pages visited</h2>
		<p>
			{#if spotless}
				All {sitePages.length} pages are clean. There is no dust left in this guide.
			{:else}
				Each tile is a page. The vacuum cleaner has cleaned {study.visited.size} of {sitePages.length},
				one for each page you have opened. Choose a dusty tile to go to its page.
			{/if}
		</p>
		<FloorPlan />
	</section>

	<div class="saved">
		<p>Your progress is saved in this browser only. It is not sent anywhere.</p>
		{#if asking}
			<div class="sure" role="group" aria-label="Delete your progress?">
				<p>
					Delete your cleared topics, achievements, visited pages, quiz scores and game stars? You
					cannot get them back.
				</p>
				<button
					type="button"
					class="btn"
					onclick={() => {
						study.clear();
						asking = false;
					}}
				>
					<Trash2 size={18} aria-hidden="true" /> Delete
				</button>
				<button type="button" class="btn" onclick={() => (asking = false)}>
					<X size={18} aria-hidden="true" /> Keep them
				</button>
			</div>
		{:else}
			<button type="button" class="btn" onclick={() => (asking = true)}>
				<Trash2 size={18} aria-hidden="true" /> Delete my progress
			</button>
		{/if}
	</div>
</div>

<style>
	.page {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-6);
		padding: var(--space-4) 0 var(--space-6);
	}

	section {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-3);
	}

	.title {
		display: flex;
		align-items: center;
		gap: var(--space-1);
	}

	section > p {
		max-width: var(--measure);
	}

	.saved,
	.sure {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2) var(--space-4);
	}

	.saved > p {
		color: var(--ink-muted);
		font-size: var(--text-small);
	}
</style>
