<script lang="ts">
	/** The topics of each unit with the best quiz score. The unit to go on with is open. */
	import { ChevronRight, ListChecks } from '@lucide/svelte';
	import { toClear } from '#lib/data/achievements';
	import { topicPath, topicsForUnit, units } from '#lib/data/nav';
	import { href } from '#lib/paths';
	import { study } from '#lib/stores/study.svelte';
	import TopicStatus from './TopicStatus.svelte';

	const current = $derived(study.next?.unit);
</script>

<div class="card list lively">
	{#each units as unit (unit.id)}
		{@const topics = topicsForUnit(unit.number)}
		{@const done = topics.filter(({ id }) => study.cleared.has(id)).length}
		<details class={unit.accent} open={unit.number === current}>
			<summary class="nudge">
				<ChevronRight size={20} aria-hidden="true" />
				<span class="index" aria-hidden="true">{unit.number}</span>
				<span class="title">Unit {unit.number}: {unit.title}</span>
				<span class="count">{done} of {topics.length} cleared</span>
			</summary>
			<ul>
				{#each topics as topic (topic.id)}
					{@const best = study.topic(topic.id)}
					<li>
						<span class="mark">
							{#if study.visited.has(topicPath(topic)) || study.cleared.has(topic.id)}
								<TopicStatus {topic} size={20} />
							{:else}<span class="none"></span>{/if}
						</span>
						<a href={href(topicPath(topic))}>{topic.title}</a>
						<span class="score">
							{#if best}
								Best {best.score} of {best.total}{#if !study.cleared.has(topic.id)}, needs {toClear(
										best.total
									)}{/if}
							{/if}
						</span>
						<a
							class="btn quiz"
							href={`${href(topicPath(topic))}#quiz`}
							aria-label={`Quiz: ${topic.title}`}
						>
							<ListChecks size={16} aria-hidden="true" /> Quiz
						</a>
					</li>
				{/each}
			</ul>
		</details>
	{/each}
</div>

<style>
	.list {
		overflow: hidden;
	}

	details + details {
		border-top: var(--border-small);
	}

	summary {
		display: grid;
		grid-template-columns: 20px 36px minmax(0, 1fr) auto;
		gap: var(--space-3);
		align-items: center;
		padding: var(--space-3) var(--space-4);
		list-style: none;
		cursor: pointer;
	}

	summary::-webkit-details-marker {
		display: none;
	}

	summary:focus-visible {
		outline-offset: -3px;
	}

	details[open] > summary > :global(svg) {
		transform: rotate(90deg);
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
	}

	.title {
		font-family: var(--font-head);
		font-weight: 700;
	}

	.count {
		font-variant-numeric: tabular-nums;
	}

	ul {
		margin: 0;
		padding: 0 var(--space-4) var(--space-3) calc(20px + var(--space-4) + var(--space-3));
		list-style: none;
	}

	li {
		display: grid;
		grid-template-columns: 36px minmax(0, 1fr) auto auto;
		gap: var(--space-1) var(--space-3);
		align-items: center;
		min-height: 52px;
		margin: 0;
	}

	li + li {
		border-top: var(--border-small);
	}

	.mark {
		display: grid;
		place-items: center;
		color: var(--accent-ink);
	}

	.mark > :global(.status) {
		margin: 0;
	}

	.none {
		width: 16px;
		height: 16px;
		border: 1.5px dashed var(--edge);
		border-radius: 50%;
	}

	.score {
		color: var(--ink-muted);
		font-size: var(--text-small);
		font-variant-numeric: tabular-nums;
	}

	.quiz {
		min-height: 36px;
		padding-block: 0;
		font-size: var(--text-small);
	}

	@media (max-width: 639px) {
		summary {
			grid-template-columns: 20px 36px minmax(0, 1fr);
		}

		.count {
			grid-column: 3;
			margin-top: calc(-1 * var(--space-2));
			font-size: var(--text-small);
		}

		ul {
			padding-left: var(--space-3);
		}

		li {
			grid-template-columns: 28px minmax(0, 1fr) auto;
			gap: 0 var(--space-2);
			padding: var(--space-2) 0;
		}

		.score {
			grid-area: 2 / 2;
		}

		.quiz {
			grid-area: 1 / 3 / span 2;
			min-height: 44px;
		}
	}
</style>
