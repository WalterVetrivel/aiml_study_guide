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
		/** On the home page it links to the progress page */
		home?: boolean;
	}

	let { children, home = false }: Props = $props();
</script>

<div class="panel">
	<!-- A tick, a medal, a graduation cap, a star and a trophy, like the shapes behind the games -->
	<svg
		class="shapes"
		viewBox="0 0 1200 300"
		preserveAspectRatio="xMinYMid slice"
		aria-hidden="true"
	>
		<path d="M-14 74l22 -22 32 32 76 -76 22 22 -98 98z" />
		<path
			d="M318 176l14 12 18 -4 7 17 17 7 -4 18 12 14 -12 14 4 18 -17 7 -7 17 -18 -4 -14 12 -14 -12 -18 4 -7 -17 -17 -7 4 -18 -12 -14 12 -14 -4 -18 17 -7 7 -17 18 4z"
		/>
		<path d="M596 -14l104 42 -104 42 -104 -42z" />
		<path d="M536 56l60 24 60 -24v38c0 22 -120 22 -120 0z" />
		<path d="M686 38h8v44h-8z" /><circle cx="690" cy="88" r="9" />
		<path d="M800 212l16 34 37 5 -27 26 6 37 -32 -18 -32 18 6 -37 -27 -26 37 -5z" />
		<path
			transform="translate(-76 0)"
			fill-rule="evenodd"
			d="M1070 116h104v16h32v22c0 30 -18 46 -42 50 -8 14 -18 22 -30 26v30h30v22h-84v-22h30v-30c-12 -4 -22 -12 -30 -26 -24 -4 -42 -20 -42 -50v-22h32zM1070 146h-18v8c0 16 8 26 20 32 -2 -10 -2 -22 -2 -40zM1174 146v0c0 18 0 30 -2 40 12 -6 20 -16 20 -32v-8z"
		/>
	</svg>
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
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-5);
		padding: var(--space-5) var(--space-6);
		border: var(--border-card);
		border-radius: var(--radius);
		background: var(--first-strong);
		color: var(--on-strong);
	}

	/* The help of the card opens over its edge, so the shapes are cut here and not on the card */
	.shapes {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: hidden;
		border-radius: inherit;
		fill: var(--on-strong);
		/* As strong as it can be with white text on the shapes still at 4.5:1 in every look */
		opacity: 0.06;
	}

	.panel > :not(.shapes) {
		position: relative;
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
