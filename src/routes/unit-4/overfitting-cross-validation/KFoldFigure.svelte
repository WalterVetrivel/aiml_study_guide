<script lang="ts">
	/** Five rounds of 5-fold cross-validation, with the running average. */
	import Figure from '#lib/viz/core/Figure.svelte';
	import StepControls from '#lib/viz/core/StepControls.svelte';
	import { Stepper, type Step } from '#lib/viz/core/stepper.svelte';

	const scores = [80, 85, 90, 75, 80];
	const K = scores.length;
	const folds = scores.map((_, i) => i);
	const average = scores.reduce((a, b) => a + b, 0) / K;
	const steps: (Step & { round: number })[] = [
		{ round: 0, caption: 'Shuffle the data and divide it into 5 equal folds.' },
		...scores.map((s, i) => ({
			round: i + 1,
			caption: `Round ${i + 1}: test on fold ${i + 1} and train on the other four folds. The accuracy is ${s}%.`
		})),
		{ round: 6, caption: `Take the average of the 5 rounds: ${average}%.` }
	];
	const stepper = new Stepper(steps);
	const round = $derived(stepper.current.round);
</script>

<Figure
	title="5-fold cross-validation"
	summary="Each row is one round. The dark box is the test fold and the pale boxes are the training folds."
	onkeydown={stepper.onkeydown}
>
	{#snippet visual()}
		<table class="folds">
			<caption>Rows show the rounds. Columns show the folds.</caption>
			<thead>
				<tr>
					<td></td>
					{#each folds as f (f)}<th scope="col">{f + 1}</th>{/each}
					<th scope="col">Score</th>
				</tr>
			</thead>
			<tbody>
				{#each scores as s, r (r)}
					<tr>
						<th scope="row">{r + 1}</th>
						{#each folds as f (f)}
							<td class:test={r < round && f === r} class:train={r < round && f !== r}>
								{r < round ? (f === r ? 'Test' : 'Train') : ''}
							</td>
						{/each}
						<td class="score">{r < round ? `${s}%` : ''}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	{/snippet}
	{#snippet controls()}
		<StepControls {stepper} />
	{/snippet}
	{#snippet results()}
		<p><strong>Average accuracy:</strong> {round > K ? `${average}%` : 'not ready yet'}</p>
	{/snippet}
</Figure>

<style>
	.folds {
		width: 100%;
		border-collapse: separate;
		border-spacing: 3px;
		table-layout: fixed;
		font-size: var(--text-small);
		font-variant-numeric: tabular-nums;
	}

	caption {
		margin-bottom: var(--space-2);
	}

	.folds th,
	.folds td {
		height: 2.4rem;
		padding: 0;
		text-align: center;
	}

	.folds tbody td:not(.score) {
		border: var(--border-small);
	}

	.folds tbody td.train {
		background: var(--second-tint);
	}

	.folds tbody td.test {
		background: var(--second-strong);
		color: var(--on-strong);
		font-weight: 600;
	}

	.score {
		font-weight: 600;
	}
</style>
