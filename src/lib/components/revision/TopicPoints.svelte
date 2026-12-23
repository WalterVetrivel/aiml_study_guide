<script lang="ts">
	/** The key points of one topic on a revision sheet */
	import type { Component } from 'svelte';
	import { prefixHeadings } from '#lib/components/content/headingPrefix';

	let { id, Body }: { id: string; Body: Component } = $props();
	// svelte-ignore state_referenced_locally
	prefixHeadings(id);
</script>

<Body />
