<script lang="ts">
	/** Move the threshold of a spam filter along its ROC curve. */
	import Figure from '#lib/viz/core/Figure.svelte';
	import Slider from '#lib/viz/core/Slider.svelte';
	import RocCurve from '#lib/viz/charts/RocCurve.svelte';
	import Heatmap from '#lib/viz/charts/Heatmap.svelte';
	import { classificationMetrics, confusion, roc } from '#lib/engines/ml';
	import { spamScores } from '#lib/data/datasets';

	const actual = spamScores.items.map((d) => d.actual);
	const scores = spamScores.items.map((d) => d.score);
	const curve = roc(actual, scores);

	let threshold = $state(0.5);
	const at = (t: number) =>
		confusion(
			actual,
			scores.map((s) => (s >= t ? 1 : 0))
		);
	const c = $derived(at(threshold));
	const m = $derived(classificationMetrics(c));
	const levels = [0.1, 0.3, 0.5, 0.7, 0.9];
</script>

<Figure
	title="Threshold of a spam filter"
	summary="40 emails with a score from 0 to 1. An email is marked as spam if its score is equal to or above the threshold."
>
	{#snippet visual()}
		<div class="pair">
			<RocCurve points={curve} current={{ fpr: m.fpr, tpr: m.recall }} />
			<Heatmap
				label={`Confusion matrix: ${c.tp} true positives, ${c.fn} false negatives, ${c.fp} false positives, ${c.tn} true negatives`}
				rows={['Actual spam', 'Actual normal']}
				cols={['Predicted spam', 'Predicted normal']}
				values={[
					[c.tp, c.fn],
					[c.fp, c.tn]
				]}
				width={420}
				height={300}
				format={(v) => String(v)}
			/>
		</div>
	{/snippet}
	{#snippet controls()}
		<Slider label="Threshold" bind:value={threshold} min={0} max={1} step={0.05} />
	{/snippet}
	{#snippet results()}
		<p aria-live="polite">
			<strong>Accuracy:</strong>
			{m.accuracy.toFixed(2)}. <strong>Precision:</strong>
			{c.tp + c.fp ? m.precision.toFixed(2) : 'not defined'}. <strong>Recall:</strong>
			{m.recall.toFixed(2)}. <strong>F1-score:</strong>
			{m.f1.toFixed(2)}.
		</p>
	{/snippet}
	{#snippet table()}
		<table>
			<thead>
				<tr><th>Threshold</th><th>TP</th><th>FP</th><th>FN</th><th>TN</th><th>Recall</th></tr>
			</thead>
			<tbody>
				{#each levels as t (t)}
					{@const r = at(t)}
					<tr>
						<td>{t}</td><td>{r.tp}</td><td>{r.fp}</td><td>{r.fn}</td><td>{r.tn}</td>
						<td>{classificationMetrics(r).recall.toFixed(2)}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	{/snippet}
</Figure>

<style>
	.pair {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
		gap: var(--space-4);
		align-items: center;
	}
</style>
