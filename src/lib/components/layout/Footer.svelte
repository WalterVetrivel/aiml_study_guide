<script lang="ts">
	import { href } from '#lib/paths';
	import { SITE_NAME } from '#lib/data/nav';
</script>

<footer class="footer">
	<div class="inner">
		<p class="disclaimer">
			<strong>This guide helps you study.</strong> Always check against your prescribed textbooks and
			class notes, which are the final word for your exams. This is not an official course resource.
		</p>
		<ul>
			<li><a href={href('/about')}>About this guide</a></li>
			<li><a href={href('/syllabus')}>Syllabus map</a></li>
			<li><a href={href('/glossary')}>Glossary</a></li>
			<li>
				<a href="https://github.com/WalterVetrivel/aiml_study_guide" rel="noopener noreferrer">
					Source on GitHub
				</a>
			</li>
		</ul>
		<p class="small">{SITE_NAME}. Content is based on Russell and Norvig, and Alpaydin.</p>
	</div>
</footer>

<style>
	.footer {
		border-top: var(--border);
		background: var(--surface);
		padding: var(--space-6) var(--space-4);
	}

	.inner {
		max-width: 1200px;
		margin: 0 auto;
		display: grid;
		gap: var(--space-4);
	}

	.disclaimer {
		max-width: var(--measure);
		padding: var(--space-3) var(--space-4);
		border: var(--border);
		background: var(--paper);
	}

	ul {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2) var(--space-5);
		list-style: none;
		margin: 0;
		padding: 0;
		font-weight: 600;
	}

	.small {
		font-size: var(--text-small);
		color: var(--ink-muted);
	}
</style>
