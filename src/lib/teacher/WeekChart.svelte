<script lang="ts">
	/** Columns for the last weeks. The value shows over a column under the pointer, and over the last one. */
	let { values, label, unit, small = false }: { values: number[]; label: string; unit: string; small?: boolean } = $props();
	const step = $derived.by(() => {
		const raw = Math.max(1, ...values) / 3;
		const size = 10 ** Math.floor(Math.log10(raw));
		return Math.max(1, [1, 2, 2.5, 5, 10].map((n) => n * size).find((n) => n >= raw && Number.isInteger(n)) ?? size * 10);
	});
	const high = $derived(step * Math.max(1, Math.ceil(Math.max(...values) / step)));
	const ticks = $derived(Array.from({ length: Math.round(high / step) + 1 }, (_, i) => i * step));
	const name = (i: number) => {
		const back = values.length - 1 - i;
		return back === 0 ? 'Last 7 days' : back === 1 ? 'The week before' : `${back} weeks ago`;
	};
</script>

<div class="chart" class:small role="group" aria-label={label}>
	<div class="plot">
		{#each ticks as t (t)}<span class="line" style:bottom={`${(t / high) * 100}%`}><i>{t}</i></span>{/each}
		<div class="cols">
			{#each values as v, i (i)}
				<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
				<div class="col" class:last={i === values.length - 1} class:edge={i > values.length - 4} class:start={i < 3} tabindex="0" role="img" aria-label={`${name(i)}: ${v} ${unit}`}>
					<span class="bar" style:height={`${(v / high) * 100}%`}><b>{v}</b></span>
					<span class="tip" aria-hidden="true"><strong>{v} {unit}</strong>{name(i)}</span>
				</div>
			{/each}
		</div>
	</div>
	<div class="axis" aria-hidden="true"><span>{values.length} weeks ago</span><span>Now</span></div>
</div>

<style>
	.chart { display: grid; gap: var(--space-2); padding-top: 22px; }
	.plot { position: relative; height: 190px; margin-left: 34px; }
	.small .plot { height: 90px; }
	.line { position: absolute; inset-inline: 0; border-top: 1px solid var(--chart-grid); }
	i { position: absolute; right: calc(100% + 8px); top: -0.75em; color: var(--ink-muted); font-size: 0.8125rem; font-style: normal; font-variant-numeric: tabular-nums; }
	.cols { position: absolute; inset: 0; display: flex; }
	.col { position: relative; flex: 1; display: flex; align-items: end; justify-content: center; }
	.bar { position: relative; width: min(24px, 64%); border-radius: 4px 4px 0 0; background: var(--series-1); }
	.col:hover .bar { background: var(--second-ink); }
	b { position: absolute; bottom: 100%; left: 50%; translate: -50%; font-size: var(--text-small); visibility: hidden; }
	.last b { visibility: visible; }
	.tip { position: absolute; bottom: calc(100% + 4px); left: 50%; translate: -50%; z-index: 3; display: grid; padding: 6px 10px; border-radius: var(--radius); background: var(--tip); color: var(--tip-ink); font-size: 0.8125rem; line-height: 1.35; white-space: nowrap; pointer-events: none; visibility: hidden; }
	.edge .tip { left: auto; right: 0; translate: 0; }
	.start .tip { left: 0; translate: 0; }
	.col:is(:hover, :focus-visible) .tip { visibility: visible; }
	.axis { display: flex; justify-content: space-between; margin-left: 34px; color: var(--ink-muted); font-size: 0.8125rem; }
	@media (forced-colors: active) { .bar { background: CanvasText; } }
</style>
