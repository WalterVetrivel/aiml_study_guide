<script lang="ts">
	/** A ### heading in a part of a page, such as "Formulas to remember" */
	import type { Snippet } from 'svelte';
	import { headingPrefix } from './headingPrefix';

	let { id, children }: { id?: string; children?: Snippet } = $props();
	const prefix = headingPrefix();
</script>

<h3 id={id && prefix ? `${prefix}-${id}` : id}>{@render children?.()}</h3>
