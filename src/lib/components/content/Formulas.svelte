<script lang="ts">
	/** The formulas of a topic, after its key points. Pages without formulas do not have it. */
	import type { Snippet } from 'svelte';
	import { Sigma } from '@lucide/svelte';

	let { children }: { children: Snippet } = $props();
</script>

<section aria-labelledby="formulas">
	<h2 id="formulas" data-toc-group="revise" data-toc-label="Formulas">
		<Sigma size={24} aria-hidden="true" /> Formulas to remember
	</h2>
	<div class="list card">{@render children()}</div>
</section>

<style>
	section {
		margin-top: var(--space-7);
	}

	h2 {
		display: flex;
		align-items: center;
		gap: 10px;
		margin: 0 0 var(--space-4);
	}

	h2 :global(svg) {
		color: var(--second-ink);
	}

	.list {
		padding: 10px 22px;
	}

	.list > :global(ul:not(.points > ul)) {
		list-style: none;
		margin: 0;
		padding: 0;
	}

	.list :global(li) {
		margin: 0;
		padding: 10px 0;
		line-height: 1.9;
	}

	.list :global(li + li:not(.points li)) {
		margin: 0;
		border-top: var(--border);
	}

	/* The formula itself, as in *f(n) = g(n) + h(n)* */
	.list :global(li :is(strong, em)) {
		padding: 3px 9px;
		border-radius: var(--radius);
		background: var(--second-tint);
		font-weight: 600;
		box-decoration-break: clone;
	}

	.list > :global(.table-scroll) {
		margin: var(--space-3) 0;
	}

	@media (max-width: 639px) {
		.list {
			padding-inline: var(--space-4);
		}
	}
</style>
