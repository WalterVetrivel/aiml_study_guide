<script lang="ts">
	import { onDestroy } from 'svelte';
	import { ExternalLink, TriangleAlert } from '@lucide/svelte';
	import OnThisPage from '#lib/components/layout/OnThisPage.svelte';
	import { toc } from '#lib/components/layout/toc.svelte';
	import SocialIcon from '#lib/components/ui/SocialIcon.svelte';
	import { profiles } from '#lib/data/author';
	import { href } from '#lib/paths';
	import photo from './walter-vetrivel.webp';
	import { BOOKS, SITE_NAME } from '#lib/data/nav';

	let article: HTMLElement | undefined = $state();
	$effect(() => {
		if (article) toc.scan(article);
	});
	onDestroy(() => toc.clear());
</script>

<svelte:head>
	<title>About this guide | {SITE_NAME}</title>
</svelte:head>

<div class="about">
	<article class="prose" bind:this={article}>
		<h1>About this guide</h1>

		<p>
			This is a free study guide for the course <strong>
				Foundations of Artificial Intelligence and Machine Learning
			</strong>. It explains every topic in the syllabus and in the unit notes, in plain English,
			with interactive diagrams, key points and quizzes.
		</p>

		<h2 id="disclaimer" data-toc-group="page">
			<TriangleAlert size={24} aria-hidden="true" /> Disclaimer
		</h2>
		<div class="card disclaimer">
			<p>
				<strong>I made this guide using Claude,</strong> an AI assistant. The source materials are the
				prescribed textbooks and the unit notes.
			</p>
			<p>
				This guide helps you study. It is <strong>not an official course resource</strong>. It can
				contain mistakes, and it cannot replace your prescribed textbooks and class notes. Always
				check against them. They are the final word for your exams.
			</p>
		</div>

		<h2 id="sources" data-toc-group="page">Sources</h2>
		<p>Topic pages are written from these sources, in this order of priority:</p>
		<ol>
			<li><strong>The unit notes and slides</strong> for Units 1 to 5.</li>
			<li><strong>The prescribed textbooks.</strong> {BOOKS.aima}; {BOOKS.alpaydin}.</li>
			<li><strong>Other sources,</strong> only to fill gaps, and always cited on the page.</li>
		</ol>
		<p>
			The guide gives section titles as well as numbers, so you can find the same material in other
			editions of the textbooks.
		</p>

		<h2 id="author" data-toc-group="page">About me</h2>
		<div class="card author">
			<img src={photo} alt="Walter Vetrivel S" width="440" height="440" />
			<div>
				<h3>Walter Vetrivel S</h3>
				<p>
					Assistant Professor,
					{@render external(
						'https://www.linkedin.com/showcase/cse-kiot/posts/',
						'Department of Computer Science and Engineering'
					)}
				</p>
				<p>
					{@render external('https://kiot.ac.in', 'Knowledge Institute of Technology, Salem')}
				</p>
				<div class="profiles">
					{#each profiles as { id, name, url } (id)}
						<a class="btn" href={url} target="_blank" rel="noopener noreferrer">
							<SocialIcon name={id} size={20} />
							{name}
							<ExternalLink size={16} aria-hidden="true" />
						</a>
					{/each}
				</div>
			</div>
		</div>
		<p>
			Hi, I'm Walter. I teach <strong>Computer Science and Engineering</strong> at
			<strong>Knowledge Institute of Technology, Salem</strong>. If you're reading this, I'm also
			probably your AI &amp; ML teacher for this semester. My subjects include
			<strong>Foundations of AI and ML</strong>,
			<strong>Database Management System</strong>, and
			<strong>Object-oriented Programming using C++</strong>.
		</p>
		<p>
			I have completed NPTEL's <strong>Cybersecurity and Privacy</strong> and
			<strong>Introduction to Machine Learning</strong>
			courses from IIT Madras, in the <strong>top 1%</strong> of candidates.
		</p>
		<p>
			Before joining <strong>KIOT</strong>, I taught <strong>IT</strong> and
			<strong>management</strong>
			subjects at the <strong> University of Canberra </strong>, Australia. There I earned a
			<strong>Master of IT and Systems</strong>
			and won the
			<strong>WIPRO Outstanding Graduate award</strong>.
		</p>
		<p>
			I'm interested in <strong>AI</strong> and <strong>cybersecurity</strong>, and I also enjoy
			<strong>UI design</strong>
			and building <strong>web apps</strong>. My main passions are
			<strong>theology, technology, and teaching</strong>.
		</p>
		<p>
			I hope you find this site both <strong>useful</strong> and <strong>fun</strong>, and that it
			inspires you to build your own sites and apps.
		</p>

		<h2 id="saved" data-toc-group="page">What this site remembers</h2>
		<p>
			You can use the whole guide with or without signing in. What it remembers, and where, depends
			on which you choose. None of it counts towards your marks.
		</p>
		<h3>Without signing in</h3>
		<p>
			Your browser saves your name, if you give it, the last topic you read, your quiz scores, the
			pages you have opened, your achievements, your game stars and your display settings. They stay
			in this browser and are not sent anywhere. You can delete them on the
			<a href={href('/progress')}>Your progress</a> page, where you can also change or remove your name.
		</p>
		<h3 id="account">When you sign in</h3>
		<p>
			These are saved in your account, in an online database (Google Firebase), so that you find
			them on all your devices:
		</p>
		<ul>
			<li>your name and email address, from your college account</li>
			<li>your batch, department and section</li>
			<li>your quiz scores and the topics you have cleared</li>
			<li>your achievements, your game stars and which games you have played</li>
			<li>the pages you have opened, for the floor plan on your progress page.</li>
		</ul>
		<p>
			The guide never sees your Google password. When you sign out, your progress is removed from
			that browser and stays in your account, so you can safely use a shared computer. Your display
			settings always stay in the browser.
		</p>
		<h3>What your teachers can see</h3>
		<p>
			Your teachers can see everything in that list except the pages you have opened. They use it to
			find the topics that need more time in class. Other students cannot see any of it.
		</p>
		<h3>How long it is kept</h3>
		<p>
			The progress in your account is kept for up to 5 years after you first sign in, as evidence
			for the accreditation of your department, and is then deleted. You cannot delete it yourself.
			If you want it removed earlier, ask your teacher.
		</p>

		<h2 id="errors" data-toc-group="page">Reporting mistakes</h2>
		<p>
			Please tell your teacher, or open an issue on the
			<a href="https://github.com/WalterVetrivel/aiml_study_guide/issues" rel="noopener noreferrer">
				project's GitHub page
			</a>.
		</p>
	</article>
	<aside><OnThisPage /></aside>
</div>

{#snippet external(to: string, label: string)}
	<a href={to} target="_blank" rel="noopener noreferrer">
		{label}<ExternalLink class="out" size={16} aria-hidden="true" />
	</a>{/snippet}

<style>
	.about {
		display: grid;
		grid-template-columns: minmax(0, 1fr) var(--rightnav-width);
		gap: var(--space-7);
		align-items: start;
		padding: var(--space-4) 0 var(--space-6);
	}

	/* As wide as the text of a topic page */
	article {
		max-width: none;
	}

	aside {
		position: sticky;
		top: calc(var(--topbar-height) + var(--space-4));
		max-height: calc(100dvh - var(--topbar-height) - var(--space-6));
		overflow-y: auto;
		scrollbar-width: thin;
		padding: var(--space-1);
	}

	#disclaimer {
		display: flex;
		align-items: center;
		gap: 10px;
	}

	#disclaimer :global(svg) {
		flex: none;
		color: var(--second-ink);
	}

	.disclaimer {
		padding: 18px 22px;
	}

	.disclaimer p + p {
		margin-top: var(--space-3);
	}

	.author {
		display: grid;
		grid-template-columns: 176px minmax(0, 1fr);
		gap: var(--space-5);
		align-items: center;
		padding: var(--space-4);
	}

	.author img {
		display: block;
		width: 100%;
		height: auto;
		border-radius: var(--radius);
	}

	.author h3 {
		margin: 0 0 var(--space-2);
	}

	.author :global(.out) {
		margin-left: var(--space-1);
		vertical-align: -2px;
	}

	.profiles {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
		margin-top: var(--space-4);
	}

	@media (max-width: 1239px) {
		.about {
			grid-template-columns: minmax(0, 1fr);
		}

		aside {
			display: none;
		}
	}

	@media (max-width: 559px) {
		.author {
			grid-template-columns: minmax(0, 1fr);
		}

		.author img {
			width: 144px;
		}
	}
</style>
