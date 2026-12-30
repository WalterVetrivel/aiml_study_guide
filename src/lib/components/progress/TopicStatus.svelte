<script lang="ts">
	/** Whether the reader has opened or cleared a topic. It shows nothing for a topic that is still new. */
	import { topicPath, type Topic } from '#lib/data/nav';
	import { study } from '#lib/stores/study.svelte';

	let { topic, size = 18 }: { topic: Topic; size?: number } = $props();
	const cleared = $derived(study.cleared.has(topic.id));
	const opened = $derived(study.visited.has(topicPath(topic)));
</script>

{#if cleared || opened}
	<span class="status" title={cleared ? 'Cleared' : 'Opened, quiz not cleared yet'}>
		<svg viewBox="0 0 20 20" width={size} height={size} class={{ cleared }} aria-hidden="true">
			<circle cx="10" cy="10" r="8" />
			{#if cleared}<path d="M6 10.300L9 13.300L14.200 7.400" />{:else}<path
					class="half"
					d="M10 2a8 8 0 0 0 0 16z"
				/>{/if}
		</svg>
		<span class="visually-hidden">({cleared ? 'cleared' : 'opened'})</span>
	</span>
{/if}

<style>
	.status {
		display: inline-grid;
		flex: none;
		margin-left: auto;
	}
	circle,
	path {
		fill: none;
		stroke: currentColor;
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-width: 1.75;
	}
	.half {
		fill: currentColor;
		stroke: none;
	}
	.cleared circle {
		fill: var(--correct-strong);
		stroke: var(--correct-strong);
	}
	.cleared path {
		stroke: var(--on-strong);
		stroke-width: 2.25;
	}
</style>
