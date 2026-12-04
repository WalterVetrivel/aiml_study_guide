<script lang="ts">
	import { ArrowLeft, ArrowRight } from '@lucide/svelte';
	import { prevNext, topicPath } from '#lib/data/nav';
	import { href } from '#lib/paths';

	let { id }: { id: string } = $props();
	const links = $derived(prevNext(id));
</script>

{#if links.prev || links.next}
	<nav class="prevnext" aria-label="Previous and next topics">
		{#if links.prev}
			<a class="card prev" href={href(topicPath(links.prev))}>
				<span class="dir"><ArrowLeft size={18} aria-hidden="true" /> Previous</span>
				<span class="title">{links.prev.title}</span>
			</a>
		{:else}
			<span></span>
		{/if}
		{#if links.next}
			<a class="card next" href={href(topicPath(links.next))}>
				<span class="dir">Next <ArrowRight size={18} aria-hidden="true" /></span>
				<span class="title">{links.next.title}</span>
			</a>
		{/if}
	</nav>
{/if}

<style>
	.prevnext {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--space-4);
		margin-top: var(--space-7);
	}

	a {
		display: grid;
		gap: var(--space-1);
		padding: var(--space-4);
		text-decoration: none;
		transition:
			transform var(--dur-press) var(--ease),
			box-shadow var(--dur-press) var(--ease);
	}

	a:hover {
		background: var(--accent);
		color: var(--on-block);
	}

	a:active {
		transform: translate(6px, 6px);
		box-shadow: var(--shadow-none);
	}

	.next {
		text-align: right;
		grid-column: 2;
	}

	.dir {
		display: inline-flex;
		align-items: center;
		gap: var(--space-1);
		font-size: var(--text-small);
		font-weight: 600;
	}

	.next .dir {
		justify-content: flex-end;
	}

	.title {
		font-weight: 800;
		font-size: var(--text-sub);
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
