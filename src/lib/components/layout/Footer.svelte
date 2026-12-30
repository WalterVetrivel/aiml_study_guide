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
			links: [progressLink, aboutLink, { path: `${REPOSITORY}/issues`, label: 'Report a mistake' }]
		}
	];
	const profileLinks = [
		...profiles.map(({ id, name, url }) => ({ id, url, label: `Walter Vetrivel S on ${name}` })),
		{ id: 'source', url: REPOSITORY, label: 'Source code of this guide on GitHub' } as const
	];
	const outside = (path: string) => path.startsWith('https:');
</script>

<footer class="footer">
	<div class="inner">
		<div class="top">
			<div class="about">
				<div class="brand">
					<a href={href('/')}><Logo /> <span>{SITE_NAME}</span></a>
					<p>A free study guide by <a href={`${href('/about')}#author`}>Walter Vetrivel S</a></p>
				</div>
				<p class="card disclaimer">
					This guide helps you study. It is not an official course resource. Always check against
					your prescribed textbooks and class notes, which are the final word for your exams.
				</p>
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
										<span>{label}</span>
									</a>
								</li>
							{/each}
						</ul>
					</div>
				{/each}
			</nav>
		</div>
		<ul class="profiles">
			{#each profileLinks as { id, url, label } (id)}
				<li>
					<a href={url} target="_blank" rel="noopener noreferrer" title={label} aria-label={label}>
						<SocialIcon name={id} size={22} />
					</a>
				</li>
			{/each}
		</ul>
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

	.about {
		display: grid;
		gap: var(--space-4);
		align-content: start;
	}

	/* The line about the guide is beside the logo, under the name */
	.brand {
		position: relative;
		padding-left: calc(44px + var(--space-3));
	}

	.brand > a {
		font-family: var(--font-head);
		font-size: var(--text-sub);
		font-weight: 700;
		line-height: var(--leading-tight);
	}

	.brand > a > :global(.mark) {
		position: absolute;
		top: 2px;
		left: 0;
	}

	.brand p {
		color: var(--ink-muted);
		font-size: 0.75rem;
	}

	.brand p a {
		color: inherit;
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.brand p a:hover {
		color: var(--second-ink);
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

	/* The line comes up to the words from below as it appears, and the words move a little */
	nav a > span {
		text-decoration: underline transparent;
		text-underline-offset: 9px;
		transition:
			color var(--dur-step) var(--ease),
			text-decoration-color var(--dur-step) var(--ease),
			text-underline-offset var(--dur-step) var(--ease),
			transform var(--dur-step) var(--ease);
	}

	nav a:is(:hover, :focus-visible) > span {
		color: var(--second-ink);
		text-decoration-color: currentColor;
		text-underline-offset: 4px;
		transform: translateX(calc(4px * var(--move)));
	}

	.profiles {
		display: flex;
		justify-content: center;
		gap: var(--space-4);
		margin-top: var(--space-6);
		padding-top: var(--space-5);
		border-top: 1px solid var(--line-control);
	}

	.profiles a {
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		border: 1px solid var(--edge);
		border-radius: 50%;
		transition:
			background-color var(--dur-step) var(--ease),
			border-color var(--dur-step) var(--ease),
			color var(--dur-step) var(--ease);
	}

	.profiles a:hover {
		border-color: var(--second-strong);
		background: var(--second-strong);
		color: var(--on-strong);
	}

	.disclaimer {
		padding: var(--space-3) var(--space-4);
		color: var(--ink-muted);
		font-size: var(--text-small);
	}

	/* The floating buttons are wider here, and must not cover the links at the end */
	@media (max-width: 1239px) {
		.footer {
			padding-bottom: 88px;
		}
	}

	@media (max-width: 1099px) {
		.top {
			grid-template-columns: minmax(0, 1fr);
		}

		.about {
			grid-template-columns: auto minmax(0, 1fr);
			gap: var(--space-6);
			align-items: center;
		}
	}

	@media (max-width: 719px) {
		.footer {
			padding-inline: var(--space-4);
		}

		.about {
			grid-template-columns: minmax(0, 1fr);
			gap: var(--space-4);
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
