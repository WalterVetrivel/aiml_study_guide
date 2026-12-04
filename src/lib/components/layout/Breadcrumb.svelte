<script lang="ts">
	import { page } from '$app/state';
	import { ArrowLeft } from '@lucide/svelte';
	import { breadcrumbs } from '#lib/data/nav';
	import { href } from '#lib/paths';

	const base = $derived(href('/').replace(/\/$/, ''));
	const crumbs = $derived(breadcrumbs(page.url.pathname.slice(base.length) || '/'));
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
		padding: var(--space-3) 0;
		font-size: var(--text-small);
		font-weight: 600;
	}

	ol {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-1) var(--space-2);
		list-style: none;
		margin: 0;
		padding: 0;
	}

	li:not(:last-child)::after {
		content: '/';
		margin-left: var(--space-2);
		font-weight: 900;
	}

	[aria-current='page'] {
		color: var(--ink-muted);
	}

	.short {
		display: none;
		align-items: center;
		gap: var(--space-1);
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
