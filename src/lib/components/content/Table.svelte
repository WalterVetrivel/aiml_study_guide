<script lang="ts">
	/**
	 * Replaces every Markdown table on a topic page. A wide table scrolls
	 * sideways inside the text column, and a scrolling region must be reachable
	 * by keyboard, so the wrapper is a focusable, labelled region.
	 */
	import type { Snippet } from 'svelte';

	let { children, ...rest }: { children?: Snippet; [key: string]: unknown } = $props();
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div class="table-scroll" role="region" aria-label="Table" tabindex="0">
	<table {...rest}>{@render children?.()}</table>
</div>
