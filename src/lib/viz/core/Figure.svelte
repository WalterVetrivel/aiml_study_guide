<script lang="ts">
	/**
	 * The frame every interactive figure uses: title bar, main visual,
	 * controls beside it (below on narrow screens), results under it,
	 * and a "Show as table" toggle that swaps in the text alternative.
	 */
	import type { Snippet } from 'svelte';
	import { Table, ChartScatter } from '@lucide/svelte';

	interface Props {
		title: string;
		/** Short text summary of what the figure shows, for everyone */
		summary: string;
		visual: Snippet;
		controls?: Snippet;
		results?: Snippet;
		table?: Snippet;
		onkeydown?: (e: KeyboardEvent) => void;
	}

	let { title, summary, visual, controls, results, table, onkeydown }: Props = $props();
	const uid = $props.id();
	let showTable = $state(false);
</script>

<figure class="figure" aria-labelledby={`${uid}-title`} data-toc-skip>
	<div class="titlebar">
		<p id={`${uid}-title`} class="title">{title}</p>
		{#if table}
			<button
				type="button"
				class="btn quiet toggle"
				aria-pressed={showTable}
				onclick={() => (showTable = !showTable)}
			>
				{#if showTable}<ChartScatter size={16} aria-hidden="true" /> Show figure{:else}<Table
						size={16}
						aria-hidden="true"
					/> Show as table{/if}
			</button>
		{/if}
	</div>

	<div class="grid" class:has-controls={!!controls}>
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<div
			class="visual"
			tabindex={onkeydown ? 0 : undefined}
			role={onkeydown ? 'group' : undefined}
			aria-label={onkeydown ? `${title}. Use left and right arrow keys to step.` : undefined}
			{onkeydown}
		>
			{#if showTable && table}
				<div class="table-alt">{@render table()}</div>
			{:else}
				{@render visual()}
			{/if}
		</div>
		{#if controls}
			<div class="controls">{@render controls()}</div>
		{/if}
	</div>

	{#if results}
		<div class="results">{@render results()}</div>
	{/if}

	<figcaption class="summary">{summary}</figcaption>
</figure>

<style>
	.figure {
		margin: var(--space-5) 0;
		overflow: hidden;
		border: var(--border);
		border-radius: var(--radius-card);
		background: var(--surface);
		box-shadow: var(--shadow-card);
		container-type: inline-size;
		max-width: none;
	}

	.titlebar {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: var(--space-3);
		min-height: 46px;
		padding: var(--space-1) var(--space-1) var(--space-1) var(--space-4);
		border-bottom: var(--border);
		background: var(--surface-muted);
	}

	.title {
		font-weight: 600;
	}

	.toggle {
		flex: none;
		min-height: 36px;
	}

	.grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}

	@container (min-width: 720px) {
		.grid.has-controls {
			grid-template-columns: minmax(0, 1fr) minmax(240px, 320px);
		}
		.grid.has-controls .controls {
			border-top: 0;
			border-left: var(--border);
		}
	}

	.visual {
		padding: var(--space-4);
		min-width: 0;
	}

	.controls {
		min-width: 0;
		grid-template-columns: minmax(0, 1fr);
		padding: var(--space-4);
		border-top: var(--border);
		background: var(--surface-muted);
		display: grid;
		gap: var(--space-4);
		align-content: start;
	}

	.results {
		padding: var(--space-3) var(--space-4);
		border-top: var(--border);
	}

	.summary {
		padding: var(--space-2) var(--space-4);
		border-top: var(--border-small);
		font-size: var(--text-small);
		color: var(--ink-muted);
	}

	.table-alt {
		overflow-x: auto;
	}

	.table-alt :global(table) {
		border: var(--border);
		font-size: var(--text-small);
	}

	.table-alt :global(th),
	.table-alt :global(td) {
		border: var(--border-small);
		padding: var(--space-1) var(--space-3);
		text-align: left;
	}

	.table-alt :global(th) {
		background: var(--surface-muted);
		font-weight: 600;
	}
</style>
