<script lang="ts">
	/** One cell for each topic, in five groups for the units. A filled cell is a cleared topic. */
	import { topicPath, topicsForUnit, units } from '#lib/data/nav';
	import { study } from '#lib/stores/study.svelte';

	const groups = units.map((unit) => ({ unit, topics: topicsForUnit(unit.number) }));
	const done = (list: { id: string }[]) => list.filter(({ id }) => study.cleared.has(id)).length;
</script>

<ul>
	{#each groups as { unit, topics } (unit.id)}
		<li class="n{topics.length}">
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
			<span class="label">
				Unit {unit.number}
				<strong>
					{done(topics)}<span aria-hidden="true">/</span><span class="visually-hidden">
						of
					</span>{topics.length}
				</strong>
			</span>
		</li>
	{/each}
</ul>

<style>
	ul {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-3) var(--space-4);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	li {
		display: grid;
		gap: 6px;
		margin: 0;
		min-width: 0;
	}
	/* The units share the line by their number of topics */
	.n5 {
		flex: 5 1 90px;
	}
	.n7 {
		flex: 7 1 110px;
	}
	.n8 {
		flex: 8 1 120px;
	}
	.n12 {
		flex: 12 1 180px;
	}
	.cells {
		display: flex;
		gap: 3px;
	}
	.cells > span {
		flex: 1;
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
	.label {
		display: flex;
		justify-content: space-between;
		gap: var(--space-2);
		font-size: var(--text-small);
		white-space: nowrap;
	}
</style>
