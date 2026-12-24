<script lang="ts">
	/** A link from an outline to the section of a topic that teaches it: "t02#properties-of-task-environments" */
	import type { Snippet } from 'svelte';
	import { topicById, topicPath } from '#lib/data/nav';
	import { href } from '#lib/paths';

	let { at, children }: { at: `t${string}#${string}`; children: Snippet } = $props();

	const path = $derived.by(() => {
		const [topic, section] = at.split('#');
		return `${topicPath(topicById(topic)!)}#${section}`;
	});
</script>

<a href={href(path)}>{@render children()}</a>
