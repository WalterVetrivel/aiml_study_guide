<script lang="ts">
	import {
		ArrowRight,
		BookOpen,
		FileQuestionMark,
		FlaskConical,
		Gamepad2,
		Lightbulb,
		ListChecks,
		Hand,
		NotebookPen,
		ScrollText
	} from '@lucide/svelte';
	import { SITE_NAME, units } from '#lib/data/nav';
	import { labs } from '#lib/data/labs';
	import { partB, partA } from '#lib/questions/bank';
	import UnitFolders from '#lib/components/pages/UnitFolders.svelte';
	import Scenery from '#lib/components/pages/Scenery.svelte';
	import Splash from '#lib/components/pages/Splash.svelte';
	import { reading } from '#lib/stores/reading.svelte';
	import { splash } from '#lib/stores/splash';
	import { href } from '#lib/paths';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	/** The splash is for entering the guide here, not for coming back from another page */
	const returning = splash.entered;
	let welcome = $state(!returning);
</script>

<svelte:head>
	<title>{SITE_NAME}</title>
</svelte:head>

{#if welcome}<Splash ondone={() => (welcome = false)} />{/if}

<div class="home">
	<header class="hero">
		<div class="hero-text">
			<h1>
				<span class="line">Foundations of</span>
				<span class="line hl">Artificial Intelligence</span>
				<span class="line">and <span class="hl alt">Machine Learning</span></span>
			</h1>
			{#if reading.last}
				{@const { topic, section, path } = reading.last}
				<div class="continue">
					<a class="btn primary" href={href(path)}>
						<BookOpen size={18} aria-hidden="true" />
						Continue reading {topic.title}
					</a>
					<p>Unit {topic.unit}{section ? `, at “${section.text}”` : ''}</p>
				</div>
			{:else}
				<a class="btn primary" href={href('/unit-1')}>
					Start with Unit 1 <ArrowRight size={18} aria-hidden="true" />
				</a>
			{/if}
		</div>
		<div class="hero-art">
			<Scenery landed play={returning} />
		</div>
	</header>

	<section aria-labelledby="units">
		<h2 id="units">Units</h2>
		<UnitFolders />
		<div class="tools">
			<a class="card clickable more" href={href('/revision')}>
				<span class="icon" aria-hidden="true"><ScrollText size={22} /></span>
				<span class="title">Revision sheets</span>
				<span class="tag">{units.length} sheets</span>
				<span class="desc">
					The key points and formulas of each unit, to read, print or download.
				</span>
			</a>
			<a class="card clickable more" href={href('/problems')}>
				<span class="icon" aria-hidden="true"><NotebookPen size={22} /></span>
				<span class="title">Worked problems</span>
				<span class="tag">{data.problems} problems</span>
				<span class="desc">Try a problem, then show the solution step by step.</span>
			</a>
			<a class="card clickable more" href={href('/quiz')}>
				<span class="icon" aria-hidden="true"><ListChecks size={22} /></span>
				<span class="title">Quizzes</span>
				<span class="tag">{data.questions} questions</span>
				<span class="desc">A quiz for each unit, or a custom quiz from the units you choose.</span>
			</a>
			<a class="card clickable more" href={href('/games')}>
				<span class="icon" aria-hidden="true"><Gamepad2 size={22} /></span>
				<span class="title">Games</span>
				<span class="tag">New</span>
				<span class="desc">Play with the ideas: program a robot, win stars and earn badges.</span>
			</a>
			<a class="card clickable more" href={href('/questions')}>
				<span class="icon" aria-hidden="true"><FileQuestionMark size={22} /></span>
				<span class="title">Question bank</span>
				<span class="tag">{partA.length + partB.length} questions</span>
				<span class="desc">
					Part A questions with sample answers, and Part B questions with sample outlines.
				</span>
			</a>
			<a class="card clickable more" href={href('/labs')}>
				<span class="icon" aria-hidden="true"><FlaskConical size={22} /></span>
				<span class="title">Labs</span>
				<span class="tag">{labs.length} exercises</span>
				<span class="desc">The lab programs, explained part by part, with their outputs.</span>
			</a>
		</div>
	</section>

	<section class="how" aria-labelledby="how">
		<h2 id="how">Using this guide</h2>
		<ol class="steps">
			<li>
				<span class="icon" aria-hidden="true"><BookOpen size={22} /></span>
				<span>
					<strong>Read</strong> a topic page. Each one lists the textbook sections it is based on.
				</span>
			</li>
			<li>
				<span class="icon" aria-hidden="true"><Hand size={22} /></span>
				<span>
					<strong>Explore</strong> the interactive diagrams. Change the controls and watch what happens.
				</span>
			</li>
			<li>
				<span class="icon" aria-hidden="true"><Lightbulb size={22} /></span>
				<span>
					<strong>Revise</strong> with the key points, and tap underlined words for their meaning.
				</span>
			</li>
			<li>
				<span class="icon" aria-hidden="true"><ListChecks size={22} /></span>
				<span>
					<strong>Check</strong> yourself with the quiz at the end of each topic, and then with the unit
					quiz.
				</span>
			</li>
		</ol>
	</section>

	<section class="disclaimer" aria-labelledby="disclaimer">
		<h2 id="disclaimer">Disclaimer</h2>
		<p>
			This guide helps you study. It is not an official course resource. Always check against your
			prescribed textbooks and class notes, which are the final word for your exams.
		</p>
		<a href={href('/about')}>Read about the sources</a>
	</section>
</div>

<style>
	.home {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-7);
		padding: var(--space-4) 0 var(--space-6);
	}

	.hero {
		position: relative;
		display: flex;
		align-items: center;
		min-height: 232px;
		padding: var(--space-4) var(--space-6);
		overflow: hidden;
		border: var(--border-card);
		border-radius: var(--radius);
		background: var(--sky);
	}

	.hero-art {
		position: absolute;
		inset: 0;
	}

	.hero-text {
		position: relative;
		z-index: 1;
		display: grid;
		gap: var(--space-3);
		justify-items: start;
		padding: var(--space-4) var(--space-5);
		border: var(--border-card);
		border-radius: var(--radius);
		background: color-mix(in srgb, var(--surface) 78%, transparent);
		backdrop-filter: blur(6px);
	}

	.continue {
		display: grid;
		gap: var(--space-1);
		justify-items: start;
	}

	.continue .btn > :global(svg) {
		flex: none;
	}

	.continue p {
		color: var(--ink-muted);
		font-size: var(--text-small);
	}

	h1 {
		font-size: clamp(1.75rem, 4vw, 2.375rem);
		line-height: 1.1;
	}

	.line {
		display: block;
	}

	.hl {
		color: var(--first-ink);
	}

	.hl.alt {
		color: var(--second-ink);
	}

	section {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-4);
	}

	.steps {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: var(--space-4) var(--space-5);
	}

	.steps li {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		gap: var(--space-3);
	}

	.icon {
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		border-radius: var(--radius);
		background: var(--first-tint);
	}

	.steps li:nth-child(even) .icon,
	.more .icon {
		background: var(--second-tint);
	}

	.tools {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 440px), 1fr));
		grid-auto-rows: 1fr;
		gap: var(--space-4);
	}

	.more {
		display: grid;
		grid-template-columns: auto auto minmax(0, 1fr);
		align-content: center;
		align-items: center;
		gap: 0 var(--space-3);
		padding: var(--space-3) var(--space-4);
		color: var(--ink);
		text-decoration: none;
	}

	.more:hover {
		color: var(--ink);
	}

	.steps li .icon :global(svg) {
		transition: transform var(--dur-play) var(--spring);
	}

	.steps li:hover .icon :global(svg) {
		transform: rotate(calc(-10deg * var(--move))) scale(calc(1 + 0.15 * var(--move)));
	}

	.more .icon {
		grid-row: span 2;
	}

	.title {
		color: var(--second-ink);
		font-family: var(--font-head);
		font-size: var(--text-sub);
		font-weight: 700;
	}

	.more .tag {
		justify-self: start;
	}

	.desc {
		grid-column: 2 / -1;
		color: var(--ink-muted);
	}

	.disclaimer {
		padding: var(--space-5);
		border: var(--border-card);
		border-radius: var(--radius);
		background: var(--surface-muted);
		justify-items: start;
	}

	.disclaimer p {
		max-width: var(--measure);
	}

	@media (max-width: 1399px) {
		.steps {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	@media (max-width: 639px) {
		.steps {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	/* The number goes under the title */
	@media (max-width: 479px) {
		.more .icon {
			grid-row: span 3;
			align-self: start;
		}

		.more .tag {
			grid-column: 2 / -1;
		}
	}

	@media (max-width: 859px) {
		.hero {
			display: block;
			min-height: 0;
			padding: var(--space-4) var(--space-4) 130px;
		}
	}
</style>
