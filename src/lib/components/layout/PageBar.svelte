<script lang="ts">
	/** The Back button on the left, and the breadcrumbs on the right */
	import { page } from '$app/state';
	import { ArrowLeft, ChevronRight } from '@lucide/svelte';
	import { labBySlug } from '#lib/data/labs';
	import { breadcrumbs } from '#lib/data/nav';
	import { href } from '#lib/paths';
	import { previousPage } from './previousPage.svelte';

	const previous = previousPage();

	const lab = (id: string) => (id.startsWith('/labs/') ? labBySlug(id.slice(6)) : undefined);
	const trail = (id: string) =>
		breadcrumbs(id).map((c) => (c.href === id ? { ...c, label: lab(id)?.title ?? c.label } : c));

	// The route id never has the site's sub-folder in it, also while the page is being built
	const id = $derived(page.route.id ?? '/');
	const crumbs = $derived(trail(id));
	const parent = $derived(crumbs.at(-2));
	const target = $derived(
		(previous.path && trail(previous.path).at(-1)?.label) ?? parent?.label ?? 'Home'
	);

	function back(event: MouseEvent) {
		// A click that opens a new tab stays a normal link
		if (event.metaKey || event.ctrlKey || event.shiftKey || !parent) return;
		event.preventDefault();
		previous.back(href(parent.href));
	}
</script>

{#if parent}
	<div class="page-bar">
		<!-- A link to the parent page until the page hydrates -->
		<a class="btn back" href={href(parent.href)} onclick={back}>
			<ArrowLeft size={18} aria-hidden="true" />
			<span>Back <span class="to">to {target}</span></span>
		</a>
		<nav aria-label="Breadcrumb">
			<ol>
				{#each crumbs as crumb, i (crumb.href)}
					<li class:parent={crumb === parent}>
						{#if i}<ChevronRight size={14} aria-hidden="true" />{/if}
						{#if i === crumbs.length - 1}
							<span aria-current="page">{crumb.label}</span>
						{:else}
							<a href={href(crumb.href)}>{crumb.label}</a>
						{/if}
					</li>
				{/each}
			</ol>
		</nav>
	</div>
{/if}

<style>
	.page-bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-4);
		padding: var(--space-4) 0;
		font-size: var(--text-small);
	}

	.back {
		min-height: 40px;
		padding: 6px 14px 6px 11px;
	}

	.to {
		color: var(--ink-muted);
		font-weight: 400;
	}

	ol {
		display: flex;
		flex-wrap: wrap;
		justify-content: flex-end;
		list-style: none;
		margin: 0;
		padding: 0;
		font-weight: 500;
	}

	li {
		display: flex;
		align-items: center;
		color: var(--ink-muted);
	}

	li > a,
	li > span {
		display: inline-flex;
		align-items: center;
		min-height: 32px;
		padding: 0 var(--space-2);
		border-radius: var(--radius-small);
		color: var(--ink-muted);
		line-height: 1.3;
		text-decoration: none;
		transition:
			background-color var(--dur-hover) var(--ease),
			color var(--dur-hover) var(--ease);
	}

	li > a:hover {
		background: var(--accent);
		color: var(--ink);
	}

	li > span {
		color: var(--ink);
	}

	/* On a phone there is room for Back and the page above this one */
	@media (max-width: 699px) {
		nav {
			text-align: right;
		}

		li:not(.parent),
		li > :global(svg),
		.to {
			display: none;
		}

		.back,
		li > a {
			min-height: 44px;
		}
	}
</style>
