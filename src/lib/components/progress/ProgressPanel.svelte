<script lang="ts">
	/** Topics cleared, unit by unit, and what to study next. The head of the progress page, and on the home page. */
	import type { Snippet } from 'svelte';
	import { ArrowRight, GraduationCap } from '@lucide/svelte';
	import { achievements } from '#lib/data/achievements';
	import { topicPath, topics } from '#lib/data/nav';
	import { sitePages } from '#lib/data/sitePages';
	import { href } from '#lib/paths';
	import { study } from '#lib/stores/study.svelte';
	import ClearHelp from './ClearHelp.svelte';
	import TopicBar from './TopicBar.svelte';

	interface Props {
		/** The heading */
		children: Snippet;
		/** On the home page it links to the progress page, and has another colour than the games above it */
		home?: boolean;
	}

	let { children, home = false }: Props = $props();
</script>

<div class="panel" class:home>
	<div class="top">
		<div class="head">
			{@render children()}
			<p class="big">
				<strong>{study.cleared.size}</strong> of {topics.length} topics cleared <ClearHelp />
			</p>
		</div>
		<div class="actions">
			{#if study.next}
				<a class="btn" href={href(topicPath(study.next))}>
					<GraduationCap size={18} aria-hidden="true" />
					<span><span class="up">Next:</span> {study.next.title}</span>
				</a>
			{/if}
			{#if home}
				<a class="more" href={href('/progress')}>
					See all your progress <ArrowRight size={18} aria-hidden="true" />
				</a>
			{/if}
		</div>
	</div>
	<!-- For a reader who has not started yet -->
	{#if home && study.ready && !study.cleared.size && !study.earnedCount}
		<p>Pass the quiz at the end of a topic to clear it, and win achievements on the way.</p>
	{/if}
	<TopicBar />
	<p class="also">
		<span><strong>{study.earnedCount}</strong> of {achievements.length} achievements</span>
		<span><strong>{study.visited.size}</strong> of {sitePages.length} pages visited</span>
	</p>
</div>

<style>
	.panel {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-5);
		padding: var(--space-5) var(--space-6);
		border: var(--border-card);
		border-radius: var(--radius);
		background: var(--second-strong);
		color: var(--on-strong);
	}

	.home {
		background: var(--first-strong);
	}

	.top,
	.also,
	.actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2) var(--space-5);
	}

	.top {
		justify-content: space-between;
	}

	.panel :global(:is(h1, h2)) {
		color: inherit;
	}

	.big {
		font-size: var(--text-sub);
	}

	.big strong {
		color: var(--art-lamp);
		font-family: var(--font-head);
		font-size: var(--text-page);
		line-height: 1.15;
	}

	.more {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		min-height: 44px;
		color: inherit;
		font-weight: 500;
	}

	.panel a:focus-visible {
		outline-color: var(--on-strong);
	}

	@media (max-width: 639px) {
		.panel {
			padding: var(--space-4);
		}
	}
</style>
