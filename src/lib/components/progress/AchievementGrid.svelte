<script lang="ts">
	/** Every achievement: won ones with their date, and the others with how far the reader is */
	import { achievements } from '#lib/data/achievements';
	import { study } from '#lib/stores/study.svelte';
	import AchievementMedal from './AchievementMedal.svelte';

	const names = [...new Set(achievements.map(({ group }) => group))];
	const groups = names.map((name) => ({
		name,
		list: achievements.filter((a) => a.group === name)
	}));
	const date = new Intl.DateTimeFormat('en-IN', {
		day: 'numeric',
		month: 'short',
		year: 'numeric'
	});
</script>

{#each groups as { name, list } (name)}
	<section aria-labelledby={`group-${name}`}>
		<h3 id={`group-${name}`}>{name}</h3>
		<ul>
			{#each list as achievement (achievement.id)}
				{@const at = study.earned(achievement.id)}
				{@const secret = name === 'Hidden' && !at}
				{@const [done, needed] = achievement.count(study.facts)}
				<li class={['card lively lift', { won: at }]}>
					<div class="medal"><AchievementMedal {achievement} earned={!!at} /></div>
					<div class="text">
						<h4>{secret ? 'Hidden achievement' : achievement.title}</h4>
						<p>{secret ? 'Keep exploring to find out what it is.' : achievement.how}</p>
						{#if at}
							<p class="note">Won on {date.format(at)}</p>
						{:else if needed > 1 && !secret}
							<div class="far">
								<progress value={done} max={needed} aria-hidden="true"></progress>
								<span>{done} of {needed}</span>
							</div>
						{/if}
					</div>
				</li>
			{/each}
		</ul>
	</section>
{/each}

<style>
	section + section {
		margin-top: var(--space-4);
	}

	h3 {
		margin-bottom: var(--space-3);
	}

	ul {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr));
		gap: var(--space-3);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		display: grid;
		grid-template-columns: 60px minmax(0, 1fr);
		gap: var(--space-4);
		align-items: center;
		margin: 0;
		padding: var(--space-3) var(--space-4);
	}

	.medal {
		transition: transform var(--dur-play) var(--spring);
	}

	li:not(.won) .medal {
		opacity: 0.75;
	}

	li:hover .medal {
		transform: rotate(calc(-8deg * var(--move))) scale(calc(1 + 0.08 * var(--move)));
	}

	.text {
		line-height: 1.4;
	}

	h4 {
		font-size: var(--text-body);
	}

	.text p {
		color: var(--ink-muted);
		font-size: var(--text-small);
	}

	.text .note {
		margin-top: 2px;
		color: var(--ink);
		font-weight: 500;
	}

	.far {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		margin-top: 2px;
		font-size: var(--text-small);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}

	progress {
		flex: 1;
		min-width: 0;
		height: 10px;
		accent-color: var(--second-ink);
	}
</style>
