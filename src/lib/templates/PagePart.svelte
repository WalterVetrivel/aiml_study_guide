<script lang="ts" module>
	// Markdown elements that a component replaces, as in Topic.svelte
	import Table from '#lib/components/content/Table.svelte';
	export { Table as table };
</script>

<script lang="ts">
	/**
	 * Template for Markdown that is part of a page: the worked examples in
	 * src/lib/examples and the key points in src/lib/revision. It adds nothing
	 * around the text, so the same file can be shown on more than one page.
	 */
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();
</script>

{@render children()}
