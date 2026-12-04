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
		gap: var(--space-1);
		font-weight: 800;
		font-variant-caps: all-small-caps;
		letter-spacing: 0.05em;
		font-size: 1rem;
	}

	ul {
		list-style: none;
		margin: var(--space-1) 0 0;
		padding: 0;
		display: grid;
		gap: var(--space-1);
	}

	li {
		display: grid;
		border-left: var(--border);
		padding-left: var(--space-3);
	}

	.book {
		font-weight: 700;
	}
</style>
