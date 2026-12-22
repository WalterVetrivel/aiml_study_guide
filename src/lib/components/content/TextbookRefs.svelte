<script lang="ts">
	import { BookOpen } from '@lucide/svelte';
	import { BOOKS, type TextbookRef } from '#lib/data/nav';

	let { refs }: { refs: TextbookRef[] } = $props();
</script>

{#if refs.length}
	<section class="refs" aria-label="Read in the textbook">
		<p class="head"><BookOpen size={16} aria-hidden="true" /> Read in the textbook</p>
		<ul>
			{#each refs as ref (ref.book + ref.sections)}
				<li>
					<span class="book">{BOOKS[ref.book]}</span>
					<span class="where">Section {ref.sections}: {ref.title}</span>
				</li>
			{/each}
		</ul>
	</section>
{/if}

<style>
	.refs {
		font-size: var(--text-small);
	}

	.head {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		font-weight: 600;
	}

	.head :global(svg) {
		color: var(--accent-ink);
	}

	ul {
		list-style: none;
		margin: var(--space-1) 0 0;
		padding: 0 0 0 var(--space-5);
		display: grid;
		gap: var(--space-1);
	}

	li {
		display: grid;
	}

	.book {
		font-weight: 500;
	}

	.where {
		color: var(--ink-muted);
	}
</style>
