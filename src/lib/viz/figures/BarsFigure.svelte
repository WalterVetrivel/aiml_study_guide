<script lang="ts">
	/**
	 * Labelled bars for the numbers of a worked example, such as a prior and a
	 * posterior. Values are written beside the bars, so colour is never needed.
	 */
	import Figure from '../core/Figure.svelte';

	interface Bar {
		label: string;
		value: number;
		/** The bar the answer is about */
		highlight?: boolean;
	}

	interface Props {
		title: string;
		summary: string;
		bars: Bar[];
		/** The value of a full bar; the largest value when left out */
		max?: number;
		digits?: number;
		unit?: string;
	}

	let { title, summary, bars, max, digits = 2, unit = '' }: Props = $props();

	const full = $derived(max ?? Math.max(...bars.map((b) => Math.abs(b.value))));
	const text = (v: number) => `${v < 0 ? '−' : ''}${Math.abs(v).toFixed(digits)}${unit}`;
</script>

<Figure {title} {summary}>
	{#snippet visual()}
		<ul class="bars">
			{#each bars as b (b.label)}
				<li>
					<p><span>{b.label}</span> <strong>{text(b.value)}</strong></p>
					<svg viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true">
						<rect class="track" width="100" height="8" />
						<rect
							class="fill"
							class:highlight={b.highlight}
							width={(Math.abs(b.value) / full) * 100}
							height="8"
						/>
					</svg>
				</li>
			{/each}
		</ul>
	{/snippet}
</Figure>

<style>
	.bars {
		display: grid;
		gap: var(--space-4);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	p {
		display: flex;
		justify-content: space-between;
		gap: var(--space-3);
		margin-bottom: var(--space-1);
	}

	strong {
		white-space: nowrap;
	}

	svg {
		display: block;
		width: 100%;
		height: 1.5rem;
		border: var(--border-card);
		border-radius: var(--radius);
	}

	.track {
		fill: var(--surface-muted);
	}

	.fill {
		fill: var(--ink-muted);
	}

	.fill.highlight {
		fill: var(--series-1);
	}
</style>
