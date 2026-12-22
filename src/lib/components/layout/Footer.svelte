<script lang="ts">
	import { href } from '#lib/paths';
	import { SITE_NAME } from '#lib/data/nav';
	import { extraLinks } from './extraLinks';
	import { CodeXml } from '@lucide/svelte';
</script>

<footer class="footer">
	<div class="inner">
		<p class="disclaimer">
			<strong>This guide helps you study.</strong> Always check against your prescribed textbooks and
			class notes, which are the final word for your exams. This is not an official course resource.
		</p>
		<ul>
			{#each extraLinks as link (link.path)}
				<li>
					<a href={href(link.path)}><link.icon size={16} aria-hidden="true" />{link.label}</a>
				</li>
			{/each}
			<li>
				<a href="https://github.com/WalterVetrivel/aiml_study_guide" rel="noopener noreferrer">
					<CodeXml size={16} aria-hidden="true" />Source on GitHub
				</a>
			</li>
		</ul>
		<p class="small">
			{SITE_NAME}. Content is based on the unit notes, Russell and Norvig, and Alpaydin.
		</p>
	</div>
</footer>

<style>
	.footer {
		border-top: var(--border);
		background: var(--surface-muted);
		padding: var(--space-6) var(--space-4);
	}

	.inner {
		max-width: 1200px;
		margin: 0 auto;
		display: grid;
		gap: var(--space-4);
		justify-items: center;
		text-align: center;
	}

	.disclaimer {
		max-width: var(--measure);
		padding: var(--space-3) var(--space-4);
		border: var(--border);
		border-radius: var(--radius);
		background: var(--surface);
	}

	ul {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2) var(--space-5);
		list-style: none;
		margin: 0;
		padding: 0;
		justify-content: center;
		font-weight: 500;
	}

	ul a {
		display: inline-flex;
		align-items: center;
		gap: var(--space-1);
	}

	.small {
		font-size: var(--text-small);
		color: var(--ink-muted);
	}
</style>
