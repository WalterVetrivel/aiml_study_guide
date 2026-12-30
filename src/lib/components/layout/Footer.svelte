<script lang="ts">
	/** The pages of the guide in groups, the author's profiles, and the disclaimer */
	import Logo from '#lib/components/mascot/Logo.svelte';
	import SocialIcon from '#lib/components/ui/SocialIcon.svelte';
	import { profiles } from '#lib/data/author';
	import { SITE_NAME, units } from '#lib/data/nav';
	import { href } from '#lib/paths';
	import { aboutLink, labsLink, progressLink, studyTools } from './extraLinks';

	const REPOSITORY = 'https://github.com/WalterVetrivel/aiml_study_guide';
	const uid = $props.id();

	const tools = (...paths: string[]) => studyTools.filter(({ path }) => paths.includes(path));
	const groups: { name: string; links: { path: string; label: string }[] }[] = [
		{
			name: 'Units',
			links: units.map(({ slug, short }) => ({ path: `/${slug}`, label: short }))
		},
		{ name: 'Revise', links: tools('/revision', '/questions', '/glossary') },
		{ name: 'Practise', links: [...tools('/problems', '/quiz', '/games'), labsLink] },
		{
			name: 'This guide',
			links: [
				progressLink,
				aboutLink,
				{ path: REPOSITORY, label: 'Source on GitHub' },
				{ path: `${REPOSITORY}/issues`, label: 'Report a mistake' }
			]
		}
	];
	const outside = (path: string) => path.startsWith('https:');
</script>

<footer class="footer">
	<div class="inner">
		<div class="top">
			<div class="about">
				<a class="brand" href={href('/')}><Logo /> {SITE_NAME}</a>
				<p>A free study guide by Walter Vetrivel S</p>
			</div>
			<nav aria-label="All pages">
				{#each groups as { name, links }, i (name)}
					<div>
						<p class="name" id={`${uid}-${i}`}>{name}</p>
						<ul aria-labelledby={`${uid}-${i}`}>
							{#each links as { path, label } (path)}
								<li>
									<a
										href={outside(path) ? path : href(path)}
										rel={outside(path) ? 'noopener noreferrer' : undefined}
									>
										{label}
									</a>
								</li>
							{/each}
						</ul>
					</div>
				{/each}
			</nav>
		</div>
		<div class="end">
			<ul class="profiles">
				{#each profiles as { id, name, url } (id)}
					<li>
						<a
							href={url}
							target="_blank"
							rel="noopener noreferrer"
							title={`Walter Vetrivel S on ${name}`}
							aria-label={`Walter Vetrivel S on ${name}`}
						>
							<SocialIcon name={id} size={22} />
						</a>
					</li>
				{/each}
			</ul>
			<p class="disclaimer">
				This guide helps you study. It is not an official course resource. Always check against your
				prescribed textbooks and class notes, which are the final word for your exams.
			</p>
		</div>
	</div>
</footer>

<style>
	.footer {
		padding: var(--space-7) var(--space-6) var(--space-6);
		background: var(--surface-muted);
	}

	.inner {
		max-width: 1200px;
		margin: 0 auto;
	}

	.top {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 2.6fr);
		gap: var(--space-6) var(--space-7);
	}

	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		margin: 0;
	}

	a {
		color: var(--ink);
		text-decoration: none;
	}

	.brand {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		margin-bottom: var(--space-2);
		font-family: var(--font-head);
		font-size: var(--text-sub);
		font-weight: 700;
		line-height: var(--leading-tight);
	}

	.about p {
		color: var(--ink-muted);
		font-size: var(--text-small);
	}

	nav {
		display: grid;
		grid-template-columns: repeat(4, auto);
		justify-content: space-between;
		gap: var(--space-5);
	}

	.name {
		margin-bottom: var(--space-1);
		font-family: var(--font-head);
		font-weight: 700;
	}

	nav a {
		display: inline-flex;
		align-items: center;
		min-height: 32px;
		color: var(--ink-muted);
		font-size: 0.9375rem;
		line-height: 1.3;
	}

	nav a:hover {
		color: var(--ink);
		text-decoration: underline;
		text-underline-offset: 4px;
	}

	.end {
		display: grid;
		gap: var(--space-4);
		justify-items: center;
		margin-top: var(--space-6);
		padding-top: var(--space-6);
		border-top: 1px solid var(--line-control);
	}

	.profiles {
		display: flex;
		gap: var(--space-3);
	}

	.profiles a {
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		border: 1px solid var(--edge);
		border-radius: 50%;
		transition:
			background-color var(--dur-hover) var(--ease),
			border-color var(--dur-hover) var(--ease),
			color var(--dur-hover) var(--ease);
	}

	.profiles a:hover {
		border-color: var(--second-strong);
		background: var(--second-strong);
		color: var(--on-strong);
	}

	.disclaimer {
		max-width: var(--measure);
		color: var(--ink-muted);
		font-size: var(--text-small);
		text-align: center;
		text-wrap: balance;
	}

	/* The floating buttons are wider here, and must not cover the disclaimer at the end */
	@media (max-width: 1239px) {
		.footer {
			padding-bottom: 88px;
		}
	}

	@media (max-width: 1099px) {
		.top {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	@media (max-width: 719px) {
		.footer {
			padding-inline: var(--space-4);
		}

		nav {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			justify-content: normal;
		}

		/* Room for a finger */
		nav a {
			min-height: 44px;
		}
	}
</style>
