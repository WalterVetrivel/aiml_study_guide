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
				'Learn how humans think. Write it as a program. Then compare the program’s steps with a person’s steps.',
			ideas: [
				'We can study the mind using introspection, psychological experiments and brain imaging.',
				'Example: the General Problem Solver (GPS) by Newell and Simon.'
			],
			limit: 'We do not fully know how humans think.',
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
			method: 'Write facts in logic and use correct rules to reach a conclusion.',
			ideas: [
				'Aristotle’s syllogisms: Socrates is a man; all men are mortal; so Socrates is mortal.',
				'This approach started the field of logic.'
			],
			limit: 'Everyday knowledge is hard to write in logic, and large problems take too much time.',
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
			question: 'Does the program behave like a person?',
			method:
				'A human judge asks written questions. The computer passes if the judge cannot tell it from a person.',
			ideas: [
				'Needs natural language processing, knowledge representation, automated reasoning and machine learning.',
				'The total Turing test also needs computer vision and robotics.'
			],
			limit: 'Copying human behaviour does not help us understand how intelligence works.',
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
			method: 'Build an agent that acts to get the best outcome, or the best expected outcome.',
			ideas: [
				'An agent senses its environment and acts on it.',
				'Logic is one way to act rationally, but not the only way.',
				'This course follows this approach.'
			],
			limit: 'In complex environments, finding the perfect action takes too much time.',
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
	summary="The rows show thinking or acting. The columns show humanly or rationally. Select a square to see the approach and its definitions."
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
		font-weight: 600;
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
		border: var(--border-control);
		border-radius: var(--radius);
		background: var(--button);
		color: var(--ink);
		box-shadow: var(--shadow-button);
		cursor: pointer;
		font: inherit;
		transition: transform var(--dur-press) var(--ease);
	}

	.cell:hover {
		background: var(--button-hover);
		box-shadow: var(--shadow-button-hover);
	}

	.cell:active {
		box-shadow: var(--shadow-pressed);
		transform: scale(0.98);
	}

	.cell[aria-pressed='true'] {
		border-color: var(--button-on-edge);
		background: var(--button-on);
		box-shadow: var(--shadow-pressed);
		color: var(--on-strong);
	}

	.cell-title {
		font-weight: 600;
		font-size: var(--text-sub);
	}

	.cell-name {
		font-size: var(--text-small);
	}

	.detail .name {
		font-weight: 600;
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
		font-weight: 600;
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
