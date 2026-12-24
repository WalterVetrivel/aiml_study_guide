<script lang="ts">
	/**
	 * The history of AI as a timeline of periods. Selecting a period shows its
	 * main events. Periods follow the unit slides.
	 */
	import Figure from '#lib/viz/core/Figure.svelte';
	import { ArrowLeft, ArrowRight } from '@lucide/svelte';

	interface Era {
		years: string;
		name: string;
		events: string[];
		mood: 'rise' | 'fall' | 'steady';
	}

	const eras: Era[] = [
		{
			years: '1940s–1950s',
			name: 'The start of AI',
			mood: 'rise',
			events: [
				'The first programmable computers are built.',
				'1950: Alan Turing publishes “Computing Machinery and Intelligence”. He asks “Can machines think?” and proposes the Turing test.'
			]
		},
		{
			years: '1956',
			name: 'Birth of AI',
			mood: 'rise',
			events: [
				'John McCarthy and others organise a summer workshop at Dartmouth College.',
				'The term “artificial intelligence” is coined.'
			]
		},
		{
			years: '1960s–1970s',
			name: 'Early success and problems',
			mood: 'fall',
			events: [
				'ELIZA, an early chatbot, can hold simple conversations.',
				'Shakey is one of the first robots that can reason about its environment.',
				'Frank Rosenblatt builds the Mark 1 Perceptron, a computer based on a neural network.',
				'Real intelligence is harder to build than people expected. Funding falls. These periods are called AI winters.'
			]
		},
		{
			years: '1980s–2000s',
			name: 'New growth',
			mood: 'steady',
			events: [
				'Expert systems are used in companies.',
				'Neural networks and machine learning become popular.',
				'1997: IBM’s Deep Blue beats the world chess champion, Garry Kasparov.'
			]
		},
		{
			years: '2010s–today',
			name: 'Modern AI',
			mood: 'rise',
			events: [
				'Faster computers, very large data sets and deep learning bring fast progress.',
				'2011: IBM Watson wins the quiz show Jeopardy.',
				'2016: DeepMind’s AlphaGo beats the Go champion, Lee Sedol.',
				'2022: OpenAI releases ChatGPT. Generative AI becomes popular.',
				'Multimodal AI can work with both images and language.'
			]
		}
	];

	let index = $state(0);
	const era = $derived(eras[index]);
	const moodText = { rise: 'Growth', fall: 'Setback', steady: 'Steady progress' };
</script>

<Figure
	title="History of AI"
	summary="Five periods in the history of AI. Select a period to see what happened."
>
	{#snippet visual()}
		<div class="wrap">
			<ol class="timeline">
				{#each eras as e, i (e.name)}
					<li>
						<button
							type="button"
							class="era {e.mood}"
							aria-pressed={index === i}
							onclick={() => (index = i)}
						>
							<span class="years">{e.years}</span>
							<span class="ename">{e.name}</span>
						</button>
					</li>
				{/each}
			</ol>
			<div class="detail" aria-live="polite">
				<p class="title">
					{era.years}: {era.name} <span class="tag">{moodText[era.mood]}</span>
				</p>
				<ul>
					{#each era.events as ev (ev)}<li>{ev}</li>{/each}
				</ul>
				<div class="nav">
					<button type="button" class="btn" disabled={index === 0} onclick={() => index--}>
						<ArrowLeft size={16} aria-hidden="true" /> Earlier
					</button>
					<button
						type="button"
						class="btn"
						disabled={index === eras.length - 1}
						onclick={() => index++}
					>
						Later <ArrowRight size={16} aria-hidden="true" />
					</button>
				</div>
				<p class="legend">
					<span class="key rise"></span> Growth <span class="key fall"></span> Setback
					<span class="key steady"></span> Steady progress
				</p>
			</div>
		</div>
	{/snippet}
	{#snippet table()}
		<table>
			<thead><tr><th>Period</th><th>Name</th><th>Main events</th></tr></thead>
			<tbody>
				{#each eras as e (e.name)}
					<tr><td>{e.years}</td><td>{e.name}</td><td>{e.events.join(' ')}</td></tr>
				{/each}
			</tbody>
		</table>
	{/snippet}
</Figure>

<style>
	.wrap {
		display: grid;
		grid-template-columns: minmax(220px, 300px) minmax(0, 1fr);
		gap: var(--space-5);
		align-items: start;
	}

	.timeline {
		display: grid;
		gap: var(--space-2);
		list-style: none;
		margin: 0;
		padding: 0;
	}

	.timeline li {
		position: relative;
		display: grid;
	}

	/* Connector from each period to the next */
	.timeline li:not(:last-child)::after {
		content: '';
		position: absolute;
		left: var(--space-4);
		bottom: calc(-1 * var(--space-2));
		height: var(--space-2);
		border-left: 2px solid var(--line-control);
	}

	.era {
		display: grid;
		grid-template-columns: 7.5rem minmax(0, 1fr);
		gap: var(--space-2);
		align-items: baseline;
		padding: var(--space-1) var(--space-2);
		text-align: left;
		font: inherit;
		border: var(--border-control);
		border-radius: var(--radius);
		background: var(--surface);
		color: var(--ink);
		cursor: pointer;
	}

	.era.rise {
		border-color: var(--line-first);
		background: var(--first-tint);
	}

	.era.fall {
		border: 1px dashed var(--line-incorrect);
		background: var(--incorrect-tint);
	}

	.era:hover {
		box-shadow: var(--shadow-lift);
	}

	.era[aria-pressed='true'] {
		border: 1px solid var(--line-second);
		background: var(--button-on);
		color: var(--on-strong);
	}

	.years {
		font-family: var(--font-mono);
		font-size: var(--text-small);
		font-weight: 600;
	}

	.ename {
		font-weight: 600;
		line-height: 1.25;
	}

	.detail {
		display: grid;
		gap: var(--space-3);
		position: sticky;
		top: calc(var(--topbar-height) + var(--space-4));
	}

	.title {
		font-weight: 600;
		font-size: var(--text-sub);
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
		align-items: center;
	}

	ul {
		margin: 0;
		padding-left: var(--space-5);
		display: grid;
		gap: var(--space-1);
	}

	.nav {
		display: flex;
		gap: var(--space-2);
		flex-wrap: wrap;
	}

	.legend {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-1) var(--space-2);
		font-size: var(--text-small);
		color: var(--ink-muted);
	}

	.key {
		display: inline-block;
		width: 1.5rem;
		height: 1rem;
		border: var(--border-control);
		border-radius: var(--radius);
		background: var(--surface);
	}

	.key.rise {
		border-color: var(--line-first);
		background: var(--first-tint);
	}

	.key.fall {
		border: 1px dashed var(--line-incorrect);
		background: var(--incorrect-tint);
	}

	@media (max-width: 720px) {
		.wrap {
			grid-template-columns: minmax(0, 1fr);
		}
		.detail {
			position: static;
		}
	}
</style>
