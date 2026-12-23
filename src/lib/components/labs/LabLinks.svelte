<script lang="ts">
	/** Links from a topic page to the lab exercises that use it */
	import { ArrowRight, FlaskConical } from '@lucide/svelte';
	import { labPath, type Lab } from '#lib/data/labs';
	import { href } from '#lib/paths';

	let { labs }: { labs: Lab[] } = $props();
</script>

<section class="card" aria-labelledby="lab-exercises">
	<h2 id="lab-exercises"><FlaskConical size={20} aria-hidden="true" /> Try it in the lab</h2>
	<ul>
		{#each labs as lab (lab.slug)}
			<li>
				<a href={href(labPath(lab))}>
					<span class="no">{lab.no}</span>
					<span>{lab.title}</span>
					<ArrowRight size={18} aria-hidden="true" />
				</a>
			</li>
		{/each}
	</ul>
</section>

<style>
	section {
		padding: var(--space-4);
	}

	h2 {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		margin-bottom: var(--space-2);
		font-size: var(--text-sub);
	}

	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}

	li {
		border-top: var(--border);
	}

	a {
		display: grid;
		grid-template-columns: 2.5em 1fr auto;
		align-items: center;
		min-height: 44px;
		padding: var(--space-1) var(--space-2);
		border-radius: var(--radius);
		font-weight: 500;
		text-decoration: none;
	}

	a:hover {
		background: var(--accent);
	}

	.no {
		font-weight: 600;
	}
</style>
