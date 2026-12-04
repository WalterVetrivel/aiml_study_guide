<script lang="ts">
	/**
	 * The four approaches to AI as a 2 × 2 grid: thinking or acting, humanly or
	 * rationally. Selecting a cell shows the approach in detail.
	 */
	import Figure from '#lib/viz/core/Figure.svelte';

	interface Approach {
		id: string;
		row: 'Thinking' | 'Acting';
		col: 'Humanly' | 'Rationally';
		name: string;
		question: string;
		method: string;
		ideas: string[];
		limit: string;
		definitions: { text: string; by: string }[];
	}

	const approaches: Approach[] = [
		{
			id: 'th',
			row: 'Thinking',
			col: 'Humanly',
			name: 'The cognitive modelling approach',
			question: 'Does the program think the way a person thinks?',
			method:
				'Build a theory of the mind, write it as a program, and compare the program’s steps with a person’s steps.',
			ideas: [
				'Three ways to study the mind: introspection, psychological experiments and brain imaging.',
				'Newell and Simon’s General Problem Solver (GPS) compared its reasoning trace with human traces.',
				'Cognitive science joins AI models with experiments from psychology.'
			],
			limit: 'It needs a precise theory of how humans think, which we do not fully have.',
			definitions: [
				{
					text: 'The exciting new effort to make computers think ... machines with minds',
					by: 'Haugeland, 1985'
				},
				{
					text: '[The automation of] activities that we associate with human thinking ... decision-making, problem solving, learning',
					by: 'Bellman, 1978'
				}
			]
		},
		{
			id: 'tr',
			row: 'Thinking',
			col: 'Rationally',
			name: 'The “laws of thought” approach',
			question: 'Does the program reason correctly?',
			method: 'Write knowledge in logic and use correct rules of inference to reach conclusions.',
			ideas: [
				'Aristotle’s syllogisms: Socrates is a man; all men are mortal; so Socrates is mortal.',
				'The study of these laws started the field of logic.',
				'The logicist tradition in AI builds intelligent systems on logical reasoning programs.'
			],
			limit:
				'Two obstacles: informal and uncertain knowledge is hard to state in logic, and solving a problem in principle is very different from solving it in practice.',
			definitions: [
				{
					text: 'The study of mental faculties through the use of computational models',
					by: 'Charniak and McDermott, 1985'
				},
				{
					text: 'The study of the computations that make it possible to perceive, reason, and act',
					by: 'Winston, 1992'
				}
			]
		},
		{
			id: 'ah',
			row: 'Acting',
			col: 'Humanly',
			name: 'The Turing test approach',
			question: 'Does the program behave so like a person that we cannot tell the difference?',
			method:
				'A human interrogator asks written questions. The computer passes if the interrogator cannot tell whether the answers come from a person or a computer.',
			ideas: [
				'Needs natural language processing, knowledge representation, automated reasoning and machine learning.',
				'The total Turing test adds a video signal and passing objects, so it also needs computer vision and robotics.',
				'These six disciplines make up most of AI.'
			],
			limit:
				'Copying human behaviour is not the same as understanding intelligence, so researchers spend little effort on passing the test.',
			definitions: [
				{
					text: 'The art of creating machines that perform functions that require intelligence when performed by people',
					by: 'Kurzweil, 1990'
				},
				{
					text: 'The study of how to make computers do things at which, at the moment, people are better',
					by: 'Rich and Knight, 1991'
				}
			]
		},
		{
			id: 'ar',
			row: 'Acting',
			col: 'Rationally',
			name: 'The rational agent approach',
			question: 'Does the program do the right thing?',
			method:
				'Design an agent that acts to achieve the best outcome, or the best expected outcome when there is uncertainty.',
			ideas: [
				'An agent perceives its environment and acts on it, autonomously and over time.',
				'Correct inference is one way to act rationally, but not the only one. A reflex, such as pulling a hand off a hot stove, can also be rational.',
				'This is the approach the textbook follows.'
			],
			limit:
				'Perfect rationality is too costly in complex environments, so real agents aim for limited rationality.',
			definitions: [
				{
					text: 'Computational Intelligence is the study of the design of intelligent agents',
					by: 'Poole et al., 1998'
				},
				{ text: 'AI ... is concerned with intelligent behavior in artifacts', by: 'Nilsson, 1998' }
			]
		}
	];

	let selected = $state('ar');
	const a = $derived(approaches.find((x) => x.id === selected)!);
</script>

<Figure
	title="Four approaches to AI"
	summary="Definitions of AI fall into four groups. The rows ask whether we care about thought or behaviour. The columns ask whether we measure against humans or against an ideal of rationality. Select a square to see the approach."
>
	{#snippet visual()}
		<div class="matrix">
			<span></span>
			<span class="head">Humanly</span>
			<span class="head">Rationally</span>
			{#each ['Thinking', 'Acting'] as row (row)}
				<span class="head side">{row}</span>
				{#each approaches.filter((x) => x.row === row) as x (x.id)}
					<button
						type="button"
						class="cell"
						aria-pressed={selected === x.id}
						onclick={() => (selected = x.id)}
					>
						<span class="cell-title">{x.row} {x.col.toLowerCase()}</span>
						<span class="cell-name">{x.name}</span>
					</button>
				{/each}
			{/each}
		</div>
	{/snippet}
	{#snippet results()}
		<div class="detail" aria-live="polite">
			<p class="name">{a.name}</p>
			<dl>
				<dt>Question</dt>
				<dd>{a.question}</dd>
				<dt>Method</dt>
				<dd>{a.method}</dd>
				<dt>Key ideas</dt>
				<dd>
					<ul>
						{#each a.ideas as idea (idea)}<li>{idea}</li>{/each}
					</ul>
				</dd>
				<dt>Limitation</dt>
				<dd>{a.limit}</dd>
				<dt>Definitions in this group</dt>
				<dd>
					<ul>
						{#each a.definitions as d (d.by)}<li>“{d.text}” ({d.by})</li>{/each}
					</ul>
				</dd>
			</dl>
		</div>
	{/snippet}
	{#snippet table()}
		<table>
			<thead><tr><th>Approach</th><th>Question</th><th>Method</th><th>Limitation</th></tr></thead>
			<tbody>
				{#each approaches as x (x.id)}
					<tr>
						<td>{x.row} {x.col.toLowerCase()}: {x.name}</td><td>{x.question}</td><td>
							{x.method}
						</td><td>{x.limit}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	{/snippet}
</Figure>

<style>
	.matrix {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) minmax(0, 1fr);
		gap: var(--space-2);
		width: min(100%, 640px);
		margin: 0 auto;
	}

	.head {
		font-weight: 800;
		text-align: center;
		align-self: end;
	}

	.side {
		align-self: center;
		writing-mode: vertical-rl;
		transform: rotate(180deg);
	}

	.cell {
		display: grid;
		gap: var(--space-1);
		align-content: start;
		min-height: 7.5rem;
		padding: var(--space-3);
		text-align: left;
		border: var(--border);
		background: var(--surface);
		color: var(--ink);
		box-shadow: var(--shadow-card);
		cursor: pointer;
		font: inherit;
		transition:
			transform 120ms ease,
			box-shadow 120ms ease;
	}

	.cell:hover {
		transform: translate(-1px, -1px);
	}

	.cell:active {
		transform: translate(2px, 2px);
		box-shadow: none;
	}

	.cell[aria-pressed='true'] {
		background: var(--unit-1);
		color: var(--on-block);
	}

	.cell-title {
		font-weight: 900;
		font-size: var(--text-sub);
	}

	.cell-name {
		font-size: var(--text-small);
	}

	.detail .name {
		font-weight: 900;
		font-size: var(--text-sub);
		margin-bottom: var(--space-2);
	}

	dl {
		display: grid;
		grid-template-columns: minmax(7rem, auto) minmax(0, 1fr);
		gap: var(--space-2) var(--space-4);
		margin: 0;
	}

	dt {
		font-weight: 800;
	}

	dd {
		margin: 0;
	}

	dd ul {
		margin: 0;
		padding-left: var(--space-4);
	}

	@media (max-width: 560px) {
		dl {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
