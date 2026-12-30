<script lang="ts">
	/** The key points and formulas of one topic on a revision sheet */
	import type { Component } from 'svelte';
	import { prefixHeadings } from '#lib/components/content/headingPrefix';

	let { id, Body, Formulas }: { id: string; Body: Component; Formulas?: Component } = $props();
	// svelte-ignore state_referenced_locally
	prefixHeadings(id);
</script>

<Body />
{#if Formulas}
	<h3>Formulas to remember</h3>
	<Formulas />
{/if}
