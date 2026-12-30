<script lang="ts">
	/** The trophy in the top bar. The ring around it fills as topics are cleared. */
	import { Trophy } from '@lucide/svelte';
	import { page } from '$app/state';
	import { topics } from '#lib/data/nav';
	import { href } from '#lib/paths';
	import { study } from '#lib/stores/study.svelte';

	const label = $derived(
		study.cleared.size
			? `Your progress: ${study.cleared.size} of ${topics.length} topics cleared`
			: 'Your progress'
	);
</script>

<a
	class="btn quiet icon-only"
	href={href('/progress')}
	title={label}
	aria-label={label}
	aria-current={page.route.id === '/progress' ? 'page' : undefined}
>
	<svg class="ring" viewBox="0 0 44 44" aria-hidden="true">
		<circle cx="22" cy="22" r="20.5" />
		{#if study.cleared.size}
			<circle
				class="done"
				cx="22"
				cy="22"
				r="20.5"
				pathLength={topics.length}
				stroke-dasharray={`${study.cleared.size} ${topics.length}`}
			/>
		{/if}
	</svg>
	<Trophy size={18} aria-hidden="true" />
</a>

<style>
	a {
		position: relative;
		flex: none;
		border-radius: 50%;
	}

	/* The ring is the edge of the button, so the button has no border of its own */
	a.icon-only:hover:not([disabled]) {
		border-color: transparent;
	}

	.ring {
		position: absolute;
		inset: -1px;
		width: 44px;
		height: 44px;
		/* Other pictures are never wider than their box, which would move the ring off the middle */
		max-width: none;
		transform: rotate(-90deg);
	}

	circle {
		fill: none;
		stroke: var(--line-control);
		stroke-width: 3;
	}

	.done {
		stroke: var(--second-ink);
	}

	a[aria-current] {
		background: var(--second-tint);
	}
</style>
