<script lang="ts">
	/**
	 * Data that a worked example needs when it stands by itself, such as a table
	 * from another section of the topic page. Only the worked problems pages show it.
	 */
	import type { Snippet } from 'svelte';
	import { isProblem } from '#lib/components/problems/context';

	let { children }: { children: Snippet } = $props();
	const show = isProblem();
</script>

{#if show}
	<div class="given">{@render children()}</div>
{/if}

<style>
	.given > :global(* + *) {
		margin-top: var(--space-3);
	}

	.given :global(svg) {
		max-height: 24rem;
		border: var(--border-card);
		border-radius: var(--radius);
		background: var(--surface);
	}
</style>
