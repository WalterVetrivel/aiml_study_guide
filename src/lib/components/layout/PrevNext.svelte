<script lang="ts">
	import { ArrowLeft, ArrowRight } from '@lucide/svelte';
	import type { PageLink } from '#lib/data/labs';
	import { href } from '#lib/paths';

	interface Props {
		prev?: PageLink;
		next?: PageLink;
		/** What the pages are, for the navigation's name */
		kind?: string;
	}

	let { prev, next, kind = 'topics' }: Props = $props();
</script>

{#if prev || next}
	<nav class="prevnext" aria-label={`Previous and next ${kind}`}>
		{#if prev}
			<a class="card clickable prev" href={href(prev.path)}>
				<span class="dir"><ArrowLeft size={18} aria-hidden="true" /> Previous</span>
				<span class="title">{prev.title}</span>
			</a>
		{:else}
			<span></span>
		{/if}
		{#if next}
			<a class="card clickable next" href={href(next.path)}>
				<span class="dir">Next <ArrowRight size={18} aria-hidden="true" /></span>
				<span class="title">{next.title}</span>
			</a>
		{/if}
	</nav>
{/if}

<style>
	.prevnext {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--space-4);
		margin-top: var(--space-6);
	}

	a {
		display: grid;
		gap: 2px;
		padding: var(--space-3) var(--space-4);
		color: var(--ink);
		text-decoration: none;
	}

	a:hover {
		color: var(--ink);
	}

	.next {
		text-align: right;
		grid-column: 2;
	}

	.dir {
		display: inline-flex;
		align-items: center;
		gap: var(--space-1);
		color: var(--ink-muted);
		font-size: var(--text-small);
	}

	.next .dir {
		justify-content: flex-end;
	}

	.title {
		font-family: var(--font-head);
		font-weight: 700;
	}

	@media (max-width: 639px) {
		.prevnext {
			grid-template-columns: 1fr;
		}
		.next {
			grid-column: 1;
		}
	}
</style>
