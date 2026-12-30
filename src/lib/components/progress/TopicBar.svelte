<script lang="ts">
	/** One cell for each topic, in five groups for the units. A filled cell is a cleared topic. */
	import { topicPath, topicsForUnit, units } from '#lib/data/nav';
	import { study } from '#lib/stores/study.svelte';

	const groups = units.map((unit) => ({ unit, topics: topicsForUnit(unit.number) }));
	const done = (list: { id: string }[]) => list.filter(({ id }) => study.cleared.has(id)).length;
</script>

<div class="bar">
	<ul>
		{#each groups as { unit, topics } (unit.id)}
			<li>
				<span>Unit {unit.number}</span>
				<span class="cells" aria-hidden="true">
					{#each topics as topic (topic.id)}
						<span
							class={{
								cleared: study.cleared.has(topic.id),
								opened: study.visited.has(topicPath(topic))
							}}
						></span>
					{/each}
				</span>
				<strong>
					{done(topics)}<span aria-hidden="true">/</span><span class="visually-hidden">
						of
					</span>{topics.length}
				</strong>
			</li>
		{/each}
	</ul>
</div>

<style>
	.bar {
		container-type: inline-size;
	}

	/* One line for each unit. All units have cells of one size, so a longer line is a larger unit. */
	ul {
		display: grid;
		gap: var(--space-2);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) 2.5em;
		gap: var(--space-3);
		align-items: center;
		margin: 0;
		font-size: var(--text-small);
		white-space: nowrap;
	}

	.cells {
		display: grid;
		grid-template-columns: repeat(12, minmax(0, 1fr));
		gap: 3px;
	}

	.cells > span {
		height: 18px;
		border: 2px solid var(--on-strong);
		border-radius: var(--radius);
		opacity: 0.45;
		transition: background-color var(--dur-step) var(--ease);
	}

	.cells > .opened {
		opacity: 1;
	}

	.cells > .cleared {
		border-color: var(--art-lamp);
		background: var(--art-lamp);
		opacity: 1;
	}

	strong {
		text-align: right;
	}

	/* Room for all units side by side, each as wide as its number of topics */
	@container (min-width: 44rem) {
		ul {
			grid-template-columns: 8fr 7fr 8fr 12fr 5fr;
			gap: var(--space-4);
		}

		li {
			grid-template-columns: minmax(0, 1fr) auto;
			gap: 6px var(--space-1);
		}

		.cells {
			grid-column: 1 / -1;
			grid-row: 1;
			grid-template-columns: none;
			grid-auto-columns: minmax(0, 1fr);
			grid-auto-flow: column;
		}
	}
</style>
