<script lang="ts">
	import { page } from '$app/state';
	import { ArrowLeft } from '@lucide/svelte';
	import { labBySlug } from '#lib/data/labs';
	import { breadcrumbs } from '#lib/data/nav';
	import { href } from '#lib/paths';

	// The route id never has the site's sub-folder in it, also while the page is being built
	const id = $derived(page.route.id ?? '/');
	const lab = $derived(id.startsWith('/labs/') ? labBySlug(id.slice(6)) : undefined);
	const crumbs = $derived(
		breadcrumbs(id).map((c) => (lab && c.href === id ? { ...c, label: lab.title } : c))
	);
	const parent = $derived(crumbs.at(-2));
</script>

{#if crumbs.length > 1}
	<nav class="breadcrumb" aria-label="Breadcrumb">
		<ol class="full">
			{#each crumbs as crumb, i (crumb.href)}
				<li>
					{#if i === crumbs.length - 1}
						<span aria-current="page">{crumb.label}</span>
					{:else}
						<a href={href(crumb.href)}>{crumb.label}</a>
					{/if}
				</li>
			{/each}
		</ol>
		{#if parent}
			<a class="short" href={href(parent.href)}>
				<ArrowLeft size={16} aria-hidden="true" />
				Back to {parent.label}
			</a>
		{/if}
	</nav>
{/if}

<style>
	.breadcrumb {
		padding: var(--space-4) 0;
		font-size: var(--text-small);
		font-weight: 500;
	}

	ol {
		display: flex;
		flex-wrap: wrap;
		row-gap: var(--space-1);
		list-style: none;
		margin: 0;
		padding: 0 0 0 1px;
	}

	li > *,
	.short {
		display: inline-flex;
		align-items: center;
		gap: var(--space-1);
		min-height: 36px;
		padding: var(--space-1) var(--space-4);
		border: var(--border);
		background: var(--button);
		color: var(--ink);
		line-height: 1.3;
		text-decoration: none;
	}

	li > * {
		margin-left: -1px;
	}

	a:hover {
		background: var(--button-hover);
	}

	a:focus-visible {
		position: relative;
		z-index: 1;
	}

	li:first-child > * {
		border-radius: var(--radius) 0 0 var(--radius);
	}

	li:last-child > * {
		border-radius: 0 var(--radius) var(--radius) 0;
		background: var(--second-tint);
	}

	.short {
		display: none;
		min-height: 44px;
		border: var(--border-control);
		border-radius: var(--radius);
		box-shadow: var(--shadow-button);
	}

	@media (max-width: 639px) {
		.full {
			display: none;
		}
		.short {
			display: inline-flex;
		}
	}
</style>
