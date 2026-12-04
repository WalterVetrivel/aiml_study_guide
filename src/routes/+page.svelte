<script lang="ts">
	import { ArrowRight, BookOpen, Lightbulb, ListChecks, Hand } from '@lucide/svelte';
	import { units, topicsForUnit, SITE_NAME } from '#lib/data/nav';
	import HeroArt from '#lib/components/pages/HeroArt.svelte';
	import { href } from '#lib/paths';
</script>

<svelte:head>
	<title>{SITE_NAME}</title>
</svelte:head>

<div class="home">
	<header class="hero">
		<div class="hero-text">
			<h1>
				<span class="line">Foundations of</span>
				<span class="line"><span class="hl">AI</span> and <span class="hl alt">ML</span></span>
			</h1>
			<a class="btn primary" href={href('/unit-1')}>
				Start with Unit 1 <ArrowRight size={18} aria-hidden="true" />
			</a>
		</div>
		<div class="hero-art">
			<HeroArt />
		</div>
	</header>

	<section class="how" aria-labelledby="how">
		<h2 id="how">Using this guide</h2>
		<ol class="steps">
			<li>
				<BookOpen size={22} aria-hidden="true" />
				<span>
					<strong>Read</strong> a topic page. Each one lists the textbook sections it is based on.
				</span>
			</li>
			<li>
				<Hand size={22} aria-hidden="true" />
				<span>
					<strong>Explore</strong> the interactive diagrams. Change the controls and watch what happens.
				</span>
			</li>
			<li>
				<Lightbulb size={22} aria-hidden="true" />
				<span>
					<strong>Revise</strong> with the key points, and tap underlined words for their meaning.
				</span>
			</li>
			<li>
				<ListChecks size={22} aria-hidden="true" />
				<span><strong>Check</strong> yourself with the quiz at the end of each topic.</span>
			</li>
		</ol>
	</section>

	<section aria-labelledby="units">
		<h2 id="units">Units</h2>
		<ul class="cards">
			{#each units as unit (unit.id)}
				{@const count = topicsForUnit(unit.number).length}
				<li class={unit.accent}>
					<a class="card unit-card" href={href(`/${unit.slug}`)}>
						<span class="num" aria-hidden="true">{unit.number}</span>
						<span class="title">Unit {unit.number}: {unit.title}</span>
						<span class="tags"><span class="tag">{count} topics</span></span>
						<span class="desc">{unit.summary}</span>
					</a>
				</li>
			{/each}
			<li class="accent-highlight">
				<a class="card unit-card" href={href('/syllabus')}>
					<span class="num" aria-hidden="true">#</span>
					<span class="title">Syllabus map</span>
					<span class="tags"><span class="tag">All units</span></span>
					<span class="desc">Every syllabus line, linked to the page that teaches it.</span>
				</a>
			</li>
		</ul>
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
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: center;
		gap: var(--space-5);
		padding: var(--space-6);
		border: var(--border);
		background: var(--surface);
		box-shadow: var(--shadow-card);
		background-image:
			linear-gradient(var(--surface-muted) 2px, transparent 2px),
			linear-gradient(90deg, var(--surface-muted) 2px, transparent 2px);
		background-size: 32px 32px;
	}

	.hero-text {
		display: grid;
		gap: var(--space-5);
		justify-items: start;
	}

	.hero-art {
		width: clamp(220px, 30vw, 380px);
	}

	h1 {
		font-size: clamp(2rem, 9vw, 4.5rem);
		line-height: 0.95;
	}

	.line {
		display: block;
	}

	.hl {
		display: inline-block;
		padding: 0 var(--space-2);
		background: var(--unit-1);
		color: var(--on-block);
		border: var(--border);
		box-shadow: var(--shadow-button);
	}

	.hl.alt {
		background: var(--unit-3);
	}

	section {
		display: grid;
		gap: var(--space-4);
	}

	.steps {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
		gap: var(--space-4);
	}

	.steps li {
		display: grid;
		grid-template-rows: auto 1fr;
		gap: var(--space-2);
		padding: var(--space-4);
		border: var(--border);
		background: var(--surface);
	}

	.cards {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		grid-auto-rows: auto;
		gap: var(--space-5);
	}

	.cards > li {
		display: grid;
		grid-row: span 4;
		grid-template-rows: subgrid;
	}

	.unit-card {
		display: grid;
		grid-row: span 4;
		grid-template-rows: subgrid;
		gap: var(--space-2);
		padding: var(--space-4);
		text-decoration: none;
		transition:
			transform var(--dur-press) var(--ease),
			box-shadow var(--dur-press) var(--ease);
	}

	.unit-card:hover {
		background: var(--surface);
		color: var(--ink);
		transform: translate(-2px, -2px);
		box-shadow: 8px 8px 0 0 var(--shadow-colour);
	}

	.unit-card:active {
		transform: translate(6px, 6px);
		box-shadow: var(--shadow-none);
	}

	.num {
		display: grid;
		place-items: center;
		width: 56px;
		height: 56px;
		border: var(--border);
		background: var(--accent);
		color: var(--on-block);
		font-size: 2rem;
		font-weight: 900;
	}

	.title {
		font-size: var(--text-sub);
		font-weight: 800;
		line-height: 1.2;
	}

	.desc {
		color: var(--ink-muted);
	}

	.disclaimer {
		padding: var(--space-5);
		border: var(--border);
		border-style: dashed;
		background: var(--surface);
		justify-items: start;
	}

	.disclaimer p {
		max-width: var(--measure);
	}

	@media (max-width: 759px) {
		.hero {
			grid-template-columns: minmax(0, 1fr);
		}

		.hero-art {
			display: none;
		}
	}

	@media (max-width: 1099px) {
		.cards {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	@media (max-width: 639px) {
		.cards {
			grid-template-columns: minmax(0, 1fr);
		}
		.hero {
			padding: var(--space-4);
		}
	}
</style>
