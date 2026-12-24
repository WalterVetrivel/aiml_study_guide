<script lang="ts">
	/** One row for each unit, linking to its revision sheet or its worked problems */
	import type { Snippet } from 'svelte';
	import { ArrowRight } from '@lucide/svelte';
	import { units, type Unit } from '#lib/data/nav';
	import { href } from '#lib/paths';

	interface Props {
		/** The folder of the pages, for example /revision */
		base: string;
		/** A short note under the title of a unit */
		note: (unit: Unit) => string;
		/** Another link at the end of the row */
		extra?: Snippet<[Unit]>;
	}

	let { base, note, extra }: Props = $props();
</script>

<ul class="card">
	{#each units as unit (unit.id)}
		<li class={unit.accent}>
			<a class="row" href={href(`${base}/${unit.slug}`)}>
				<span class="index" aria-hidden="true">{unit.number}</span>
				<span class="text">
					<span class="title">Unit {unit.number}: {unit.title}</span>
					<span class="desc">{note(unit)}</span>
				</span>
				<ArrowRight size={20} aria-hidden="true" />
			</a>
			{#if extra}<div class="extra">{@render extra(unit)}</div>{/if}
		</li>
	{/each}
</ul>

<style>
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
		overflow: hidden;
	}

	li {
		display: flex;
		align-items: stretch;
	}

	li + li {
		border-top: var(--border-small);
	}

	.row {
		flex: 1;
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) auto;
		gap: var(--space-4);
		align-items: center;
		padding: var(--space-3) var(--space-4);
		text-decoration: none;
		transition: background-color var(--dur-hover) var(--ease);
	}

	.row:hover {
		background: var(--accent);
		color: var(--ink);
	}

	.row:focus-visible {
		outline-offset: -3px;
	}

	.index {
		display: grid;
		place-items: center;
		width: 36px;
		height: 36px;
		border-radius: var(--radius);
		background: var(--accent-strong);
		color: var(--on-strong);
		font-weight: 600;
		transition: transform var(--dur-play) var(--spring);
	}

	.row:hover .index {
		transform: scale(calc(1 + 0.1 * var(--move)));
	}

	.text {
		display: grid;
	}

	.title {
		font-family: var(--font-head);
		font-weight: 700;
	}

	.desc {
		color: var(--ink);
		font-size: var(--text-small);
	}

	.extra {
		display: grid;
		align-items: center;
		padding: var(--space-3) var(--space-4);
	}

	@media (max-width: 639px) {
		li {
			display: grid;
			grid-template-columns: minmax(0, 1fr);
		}

		.extra {
			justify-items: start;
			padding-top: 0;
		}
	}
</style>
