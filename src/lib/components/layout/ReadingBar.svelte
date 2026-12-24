<script lang="ts">
	/** A line along the bottom of the top bar that grows as the reader goes down a topic page */
	import type { Attachment } from 'svelte/attachments';
	import { onRead } from './onRead';

	const grow: Attachment<HTMLElement> = (line) =>
		onRead((read) => line.style.setProperty('--read', String(read)));
</script>

<div class="reading-bar" aria-hidden="true" {@attach grow}></div>

<style>
	.reading-bar {
		position: absolute;
		inset: auto 0 -2px;
		height: 3px;
		background: var(--second-ink);
		transform: scaleX(var(--read, 0));
		transform-origin: left;
	}
</style>
