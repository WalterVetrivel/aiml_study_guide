<script lang="ts">
	/** How many achievements are won, as a large number and a bar */
	import { achievements } from '#lib/data/achievements';
	import { study } from '#lib/stores/study.svelte';
</script>

<div class="total">
	<p>
		<strong>{study.earnedCount}</strong><span aria-hidden="true">/</span><span
			class="visually-hidden"
		>
			of
		</span>{achievements.length}<span class="visually-hidden"> achievements won</span>
	</p>
	<progress value={study.earnedCount} max={achievements.length} aria-hidden="true"></progress>
</div>

<style>
	.total {
		display: flex;
		align-items: center;
		gap: var(--space-4);
	}

	p {
		color: var(--ink-muted);
		font-family: var(--font-head);
		font-size: var(--text-section);
		font-variant-numeric: tabular-nums;
		line-height: 1.15;
		white-space: nowrap;
	}

	strong {
		color: var(--second-ink);
		font-size: var(--text-page);
	}

	progress {
		appearance: none;
		flex: 1;
		min-width: 0;
		height: 16px;
		overflow: clip;
		border: 1px solid var(--edge);
		border-radius: var(--radius);
		background: var(--surface);
	}

	progress::-webkit-progress-bar {
		background: transparent;
	}

	/* One rule for each browser: together, both would be ignored */
	progress::-webkit-progress-value {
		background: var(--second-ink);
		transition: inline-size var(--dur-play) var(--ease);
	}

	progress::-moz-progress-bar {
		background: var(--second-ink);
	}

	@media (forced-colors: active) {
		progress {
			appearance: auto;
		}
	}
</style>
