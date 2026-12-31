<script lang="ts">
	/** What the reader has done in the guide: topics cleared, achievements, and pages visited */
	import { Pencil, Trash2, X } from '@lucide/svelte';
	import AchievementCount from '#lib/components/progress/AchievementCount.svelte';
	import AchievementGrid from '#lib/components/progress/AchievementGrid.svelte';
	import ClearHelp from '#lib/components/progress/ClearHelp.svelte';
	import FloorPlan from '#lib/components/progress/FloorPlan.svelte';
	import ProgressPanel from '#lib/components/progress/ProgressPanel.svelte';
	import StudyInsights from '#lib/components/progress/StudyInsights.svelte';
	import UnitProgress from '#lib/components/progress/UnitProgress.svelte';
	import SavedNote from '#lib/components/student/SavedNote.svelte';
	import { SITE_NAME } from '#lib/data/nav';
	import { sitePages } from '#lib/data/sitePages';
	import { session } from '#lib/stores/session.svelte';
	import { student } from '#lib/stores/student.svelte';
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
	<ProgressPanel>
		<div class="hello">
			<h1>{student.name ? `Hi, ${student.name}` : 'Your progress'}</h1>
			{#if student.ready && !session.user}
				<button type="button" class="edit" onclick={() => (student.editing = true)}>
					<Pencil size={16} aria-hidden="true" />
					{student.name ? 'Change name' : 'Add your name'}
				</button>
			{/if}
		</div>
	</ProgressPanel>

	<section aria-labelledby="insights">
		<h2 id="insights">How you are doing</h2>
		<StudyInsights />
	</section>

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
				Each tile is a page. Rob the Robot has cleaned {study.visited.size} of {sitePages.length},
				one for each page you have opened. Choose a dusty tile to go to its page.
			{/if}
		</p>
		{#if session.user && !session.user.teacher}
			<p>Only you can see this. Your teachers cannot see which pages you open.</p>
		{/if}
		<FloorPlan />
	</section>

	<div class="saved">
		<p><SavedNote /></p>
		{#if session.user}
			<!-- Teachers follow the progress of the class, so it cannot be deleted from here -->
		{:else if asking}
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

	.hello {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0 var(--space-4);
	}

	h1 {
		min-width: 0;
		overflow-wrap: anywhere;
	}

	.edit {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		min-height: 44px;
		padding: 0;
		border: 0;
		background: none;
		color: var(--on-strong);
		font: inherit;
		font-size: var(--text-small);
		font-weight: 500;
		text-decoration: underline;
		text-underline-offset: 0.2em;
		cursor: pointer;
	}

	.edit:hover {
		text-decoration-thickness: 2px;
	}

	.edit:focus-visible {
		outline-color: var(--on-strong);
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
