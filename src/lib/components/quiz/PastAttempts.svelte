<script lang="ts">
	/** A list of finished quizzes, newest first */
	import { ChevronDown } from '@lucide/svelte';
	import { attemptDate, attemptName, best, type Attempt } from '#lib/stores/attempts.svelte';

	interface Props {
		list: Attempt[];
		/** Show the name of each quiz, when the list has more than one kind */
		named?: boolean;
	}

	let { list, named = false }: Props = $props();
	const FEW = 5;
	let all = $state(false);
	const shown = $derived(all ? list : list.slice(0, FEW));
	const top = $derived(named || list.length < 2 ? undefined : best(list));
	const percent = (a: Attempt) => Math.round((100 * a.score) / a.total);
</script>

<ul class="card">
	{#each shown as attempt (attempt)}
		<li class:named>
			{#if named}<span class="name">{attemptName(attempt)}</span>{/if}
			<span class="date">{attemptDate(attempt)}</span>
			<progress value={attempt.score} max={attempt.total} aria-hidden="true"></progress>
			<span class="score">{attempt.score} out of {attempt.total}</span>
			<span class="percent">
				{percent(attempt)}%
				{#if attempt === top}<span class="tag">Best</span>{/if}
			</span>
		</li>
	{/each}
</ul>
{#if !all && list.length > FEW}
	<button type="button" class="btn" onclick={() => (all = true)}>
		<ChevronDown size={18} aria-hidden="true" /> Show all {list.length} attempts
	</button>
{/if}

<style>
	ul {
		width: 100%;
		margin: 0;
		padding: 0;
		overflow: hidden;
		list-style: none;
	}

	li {
		display: grid;
		grid-template-columns: 7.5rem minmax(60px, 1fr) 6.5rem 6.5rem;
		align-items: center;
		gap: var(--space-1) var(--space-4);
		min-height: 48px;
		padding: var(--space-2) var(--space-4);
	}

	.named {
		grid-template-columns: minmax(0, 2fr) 7.5rem minmax(60px, 1fr) 6.5rem 3rem;
	}

	li + li {
		border-top: var(--border-small);
	}

	.name {
		font-weight: 500;
	}

	.date {
		color: var(--ink-muted);
	}

	.score {
		font-variant-numeric: tabular-nums;
	}

	.percent {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}

	progress {
		width: 100%;
		height: 10px;
		accent-color: var(--second-ink);
	}

	@media (max-width: 759px) {
		li,
		.named {
			grid-template-columns: minmax(0, 1fr) auto auto;
		}

		.name {
			grid-column: 1 / -1;
		}

		progress {
			display: none;
		}
	}
</style>
