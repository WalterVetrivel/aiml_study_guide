<script lang="ts">
	/**
	 * Everything in a worked example after its question. A topic page shows it
	 * straight away. A worked problems page keeps it closed until it is asked for.
	 */
	import type { Snippet } from 'svelte';
	import { Eye, EyeOff } from '@lucide/svelte';
	import { isProblem } from '#lib/components/problems/context';

	let { children }: { children: Snippet } = $props();
	const closed = isProblem();
</script>

{#if closed}
	<details>
		<summary class="btn">
			<span class="show"><Eye size={18} aria-hidden="true" /> Show the solution</span>
			<span class="hide"><EyeOff size={18} aria-hidden="true" /> Hide the solution</span>
		</summary>
		<div class="solution">{@render children()}</div>
	</details>
{:else}
	{@render children()}
{/if}

<style>
	summary {
		width: fit-content;
		list-style: none;
	}

	summary::-webkit-details-marker {
		display: none;
	}

	summary span {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
	}

	details[open] .show,
	details:not([open]) .hide {
		display: none;
	}

	.solution {
		margin-top: var(--space-4);
	}

	.solution > :global(* + *) {
		margin-top: var(--space-4);
	}
</style>
