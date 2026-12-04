<script lang="ts">
	/**
	 * The history of AI as a timeline of periods. Selecting a period shows its
	 * main events. Periods follow the textbook, with recent milestones added.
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
			years: '1943–1955',
			name: 'Gestation',
			mood: 'rise',
			events: [
				'1943: McCulloch and Pitts propose a model of artificial neurons that can compute any logical function.',
				'1949: Hebb gives a simple rule for updating connection strengths between neurons (Hebbian learning).',
				'1950: Minsky and Edmonds build SNARC, the first neural network computer.',
				'1950: Turing publishes “Computing Machinery and Intelligence”. It asks “Can machines think?” and proposes the Turing test, machine learning and reinforcement learning.'
			]
		},
		{
			years: '1956',
			name: 'Birth of AI',
			mood: 'rise',
			events: [
				'John McCarthy organises a two-month workshop at Dartmouth College.',
				'The name “artificial intelligence” is adopted at this workshop.',
				'Newell and Simon show the Logic Theorist, a program that proves theorems.'
			]
		},
		{
			years: '1952–1969',
			name: 'Early enthusiasm',
			mood: 'rise',
			events: [
				'Newell and Simon’s General Problem Solver imitates human problem solving.',
				'Samuel’s checkers program learns to play better than its author.',
				'1958: McCarthy defines the Lisp language and describes the Advice Taker.',
				'Microworlds such as the blocks world are used to study vision and planning.',
				'Rosenblatt’s perceptrons and the convergence theorem for their learning rule.'
			]
		},
		{
			years: '1966–1973',
			name: 'A dose of reality',
			mood: 'fall',
			events: [
				'Early machine translation fails because programs know nothing about the meaning of text.',
				'Many problems are intractable: methods that work on microworlds hit a combinatorial explosion on real problems.',
				'1969: Minsky and Papert show the limits of simple perceptrons, and neural network funding falls.',
				'1973: the Lighthill report leads the British government to cut AI research funding.'
			]
		},
		{
			years: '1969–1979',
			name: 'Knowledge-based systems',
			mood: 'rise',
			events: [
				'Programs use a lot of domain knowledge instead of general “weak methods”.',
				'DENDRAL works out molecular structure from mass spectrometer data.',
				'MYCIN diagnoses blood infections using about 450 rules and certainty factors.',
				'These are the first expert systems.'
			]
		},
		{
			years: '1980–present',
			name: 'AI becomes an industry',
			mood: 'steady',
			events: [
				'R1, the first successful commercial expert system, configures computer orders and saves its company millions each year.',
				'Japan starts the Fifth Generation project, and other countries respond with their own programmes.',
				'Many companies fail to deliver on big promises, which leads to the “AI winter”.'
			]
		},
		{
			years: '1986–present',
			name: 'Return of neural networks',
			mood: 'rise',
			events: [
				'The back-propagation learning algorithm is reinvented and widely used.',
				'Connectionist models compete with symbolic and logicist approaches.'
			]
		},
		{
			years: '1987–present',
			name: 'AI adopts the scientific method',
			mood: 'steady',
			events: [
				'Research builds on existing theory, with rigorous proofs and experiments on real data.',
				'Hidden Markov models lead speech recognition.',
				'Bayesian networks bring probability into reasoning under uncertainty.',
				'1997: IBM’s Deep Blue beats world chess champion Garry Kasparov.'
			]
		},
		{
			years: '1995–present',
			name: 'Intelligent agents',
			mood: 'steady',
			events: [
				'Researchers look again at the “whole agent” problem.',
				'Agents appear on the internet: search engines, recommender systems and website builders.',
				'Subfields such as vision, planning and learning are combined inside agents.'
			]
		},
		{
			years: '2001–present',
			name: 'Very large data sets',
			mood: 'rise',
			events: [
				'With enough data, simple learning methods can beat clever algorithms on less data.',
				'2011: IBM Watson beats champions at the quiz show Jeopardy!',
				'2012 onwards: deep learning, more computing power and big data drive rapid progress in vision and speech.',
				'2016: DeepMind’s AlphaGo beats Go champion Lee Sedol.',
				'2022: generative AI chatbots such as ChatGPT reach the public. Multimodal models that join vision and language follow.'
			]
		}
	];

	let index = $state(0);
	const era = $derived(eras[index]);
	const moodText = { rise: 'Growth', fall: 'Setback', steady: 'Steady progress' };
</script>

<Figure
	title="History of AI"
	summary="Ten periods in the history of AI, from the first neural models to modern deep learning. Select a period to see what happened."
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
		border-left: var(--border);
	}

	.era {
		display: grid;
		grid-template-columns: 7.5rem minmax(0, 1fr);
		gap: var(--space-2);
		align-items: baseline;
		padding: var(--space-1) var(--space-2);
		text-align: left;
		font: inherit;
		border: var(--border);
		background: var(--surface);
		color: var(--ink);
		cursor: pointer;
		transition:
			transform 120ms ease,
			box-shadow 120ms ease;
	}

	.era.rise {
		border-left-width: 8px;
	}

	.era.fall {
		border-style: dashed;
	}

	.era:hover {
		transform: translate(-1px, -1px);
		box-shadow: 3px 3px 0 0 var(--shadow-colour);
	}

	.era[aria-pressed='true'] {
		background: var(--unit-1);
		color: var(--on-block);
		box-shadow: var(--shadow-card);
	}

	.years {
		font-family: var(--font-mono);
		font-size: var(--text-small);
		font-weight: 700;
	}

	.ename {
		font-weight: 800;
		line-height: 1.25;
	}

	.detail {
		display: grid;
		gap: var(--space-3);
		position: sticky;
		top: calc(var(--topbar-height) + var(--space-4));
	}

	.title {
		font-weight: 900;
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
		border: var(--border-small);
		background: var(--surface);
	}

	.key.rise {
		border-left-width: 6px;
	}

	.key.fall {
		border-style: dashed;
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
