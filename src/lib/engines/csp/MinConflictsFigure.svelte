<script lang="ts">
	/** Min-conflicts on 4-queens, one step at a time, with the conflicts of each row */
	import Figure from '#lib/viz/core/Figure.svelte';
	import StepControls from '#lib/viz/core/StepControls.svelte';
	import { Stepper } from '#lib/viz/core/stepper.svelte';
	import { minConflictsSteps, type MinConflictsStep } from './minConflictsSteps';

	interface Props {
		title: string;
		/** The row of the queen in each column */
		start: number[];
		/** The columns to change, from 0 */
		columns: number[];
	}

	let { title, start, columns }: Props = $props();

	const steps = $derived(minConflictsSteps(start, columns));
	const stepper = new Stepper<MinConflictsStep>([]);
	$effect(() => {
		stepper.setSteps(steps);
	});
	const s = $derived(stepper.current ?? steps[0]);
	const rows = $derived(start.map((_, i) => start.length - i));
</script>

<Figure
	{title}
	summary="Qi is the queen in column i. Row 1 is at the bottom of the board. The numbers show how many queens would attack the queen of that column in each row."
	onkeydown={stepper.onkeydown}
>
	{#snippet visual()}
		<div class="board" role="img" aria-label={`Board. ${s.caption}`}>
			{#each rows as row (row)}
				{#each s.rows as queen, c (c)}
					<div class="sq" class:dark={(row + c) % 2 === 0} class:chosen={s.column === c}>
						{#if queen === row}<span class="queen" aria-hidden="true">♛</span>{/if}
						{#if s.column === c}
							<span class="count" class:beside={queen === row} aria-hidden="true">
								{s.counts?.[row - 1]}
							</span>
						{/if}
					</div>
				{/each}
			{/each}
			{#each start.keys() as c (c)}<span class="name" aria-hidden="true">Q{c + 1}</span>{/each}
		</div>
	{/snippet}

	{#snippet controls()}
		<StepControls {stepper} />
	{/snippet}

	{#snippet results()}
		<p><strong>Pairs of queens in conflict:</strong> {s.conflicts}.</p>
	{/snippet}

	{#snippet table()}
		<table>
			<thead><tr><th>Step</th><th>What happens</th></tr></thead>
			<tbody>
				{#each steps as step, i (i)}
					<tr><td>{i + 1}</td><td>{step.caption}</td></tr>
				{/each}
			</tbody>
		</table>
	{/snippet}
</Figure>

<style>
	.board {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		width: min(100%, 260px);
		margin: 0 auto;
		overflow: hidden;
		border: var(--border-control);
		border-radius: var(--radius);
	}

	.sq {
		position: relative;
		display: grid;
		place-items: center;
		aspect-ratio: 1;
		background: var(--surface);
		font-size: 30px;
		line-height: 1;
	}

	.sq.dark {
		background: var(--first-tint);
	}

	.sq.chosen {
		background: var(--second-tint);
		box-shadow: inset 0 0 0 1px var(--second-ink);
	}

	.queen {
		color: var(--ink);
	}

	.count {
		color: var(--ink);
		font-size: var(--text-sub);
		font-weight: 700;
	}

	.count.beside {
		position: absolute;
		top: 4px;
		right: 6px;
		font-size: var(--text-small);
	}

	.name {
		padding-block: 2px;
		border-top: var(--border);
		font-size: var(--text-small);
		font-weight: 600;
		text-align: center;
	}
</style>
