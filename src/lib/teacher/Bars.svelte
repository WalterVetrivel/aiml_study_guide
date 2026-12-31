<script lang="ts">
	/** Rows with a name, a bar and a number, longest or shortest first */
	import { href } from '#lib/paths';
	interface Row {
		label: string;
		value: number;
		text?: string;
		note?: string;
		path?: string;
	}
	/** `weak` uses the other colour of the theme */
	let { rows, max, weak = false }: { rows: Row[]; max: number; weak?: boolean } = $props();
</script>

<ul class:weak>
	{#each rows as row (row.label)}
		<li title={row.note}>
			<span class="name">
				{#if row.path}<a href={href(row.path)}>
						{row.label}
					</a>{:else}{row.label}{/if}{#if row.note}<small>{row.note}</small>{/if}
			</span>
			<span class="track" aria-hidden="true">
				<span class="bar" style:width={`${max ? (row.value / max) * 100 : 0}%`}></span>
			</span>
			<span class="value">{row.text ?? row.value}</span>
		</li>
	{/each}
</ul>

<style>
	ul {
		display: grid;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	li {
		display: grid;
		grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr) 3.2em;
		align-items: center;
		gap: var(--space-3);
		min-height: 38px;
		padding: 4px 0;
	}
	li + li {
		border-top: var(--border-small);
	}
	.name {
		line-height: 1.3;
		font-size: 0.9375rem;
	}
	a {
		color: var(--ink);
		text-decoration-color: var(--line-control);
	}
	a:hover {
		color: var(--second-ink);
	}
	small {
		display: block;
		color: var(--ink-muted);
		font-size: 0.8125rem;
	}
	.track {
		height: 12px;
	}
	.bar {
		display: block;
		height: 100%;
		min-width: 2px;
		border-radius: 0 4px 4px 0;
		background: var(--series-1);
	}
	.weak .bar {
		background: var(--first-ink);
	}
	.weak a {
		color: var(--first-ink);
	}
	.weak a:hover {
		color: var(--second-ink);
	}
	.value {
		font-weight: 700;
		font-variant-numeric: tabular-nums;
		text-align: right;
	}
	@media (forced-colors: active) {
		.bar {
			background: CanvasText;
		}
	}
</style>
