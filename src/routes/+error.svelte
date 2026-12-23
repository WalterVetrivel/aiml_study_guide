<script lang="ts">
	import { page } from '$app/state';
	import { href } from '#lib/paths';
	import { House } from '@lucide/svelte';
</script>

<div class="error">
	<p class="code">{page.status}</p>
	<h1>{page.status === 404 ? 'Page not found' : 'Something went wrong'}</h1>
	<p>
		{page.status === 404
			? 'This page does not exist, or it is not written yet.'
			: page.error?.message}
	</p>
	<a class="btn primary" href={href('/')}>
		<House size={18} aria-hidden="true" /> Go to the home page
	</a>
</div>

<style>
	.error {
		display: grid;
		gap: var(--space-4);
		justify-items: start;
		padding: var(--space-7) 0;
	}

	.code {
		font-size: 6rem;
		font-weight: 700;
		color: var(--first-ink);
		line-height: 1;
	}
</style>
