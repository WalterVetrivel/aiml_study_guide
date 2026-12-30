<script lang="ts">
	/**
	 * Every page of the guide as a tile on the floor of a house. A page that the reader has
	 * not opened is dusty, and the mascot cleans it on the first visit.
	 */
	import Mascot from '#lib/components/mascot/Mascot.svelte';
	import { pageGroups, sitePages } from '#lib/data/sitePages';
	import { href } from '#lib/paths';
	import { study } from '#lib/stores/study.svelte';

	const clean = $derived(sitePages.filter(({ path }) => study.visited.has(path)).length);
	const spotless = $derived(clean === sitePages.length);
</script>

<div class="floor" class:spotless>
	{#each pageGroups as group (group.label)}
		{@const done = group.pages.filter(({ path }) => study.visited.has(path)).length}
		<section aria-label={group.label}>
			<h3>
				{group.label}
				<span class="count">{done} of {group.pages.length}</span>
			</h3>
			<ul>
				{#each group.pages as { path, label } (path)}
					{@const visited = study.visited.has(path)}
					<li>
						<a
							class:visited
							href={href(path)}
							title={visited ? label : `${label} (not visited yet)`}
							aria-label={visited ? `${label}, visited` : `${label}, not visited yet`}
						>
							<svg viewBox="0 0 40 40" aria-hidden="true">
								{#if visited}
									<path class="shine" d="M8 17L17 8M9 25L25 9" />
								{:else}
									<path
										class="dust"
										d="M6 30q3 -6 8 -3q3 -5 8 -1q6 -2 7 4q4 0 4 4H5q-1 -3 1 -4zM10 11h.1M27 8h.1M31 18h.1M16 18h.1"
									/>
								{/if}
							</svg>
							{#if path === study.newestPage}
								<span class="robot"><Mascot mood={spotless ? 'cheer' : 'cleaning'} /></span>
							{/if}
						</a>
					</li>
				{/each}
			</ul>
		</section>
	{/each}
</div>

<style>
	.floor {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 250px), 1fr));
		gap: 6px;
		padding: 6px;
		border-radius: var(--radius);
		/* The walls between the rooms */
		background: var(--second-strong);
	}

	section {
		padding: var(--space-3);
		background: var(--surface);
	}

	h3 {
		display: flex;
		justify-content: space-between;
		gap: var(--space-2);
		margin-bottom: var(--space-2);
		font-size: var(--text-body);
	}

	.count {
		color: var(--ink-muted);
		font-family: var(--font-sans);
		font-size: var(--text-small);
		font-weight: 400;
	}

	ul {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(34px, 1fr));
		gap: 3px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		margin: 0;
	}

	a {
		position: relative;
		display: block;
		aspect-ratio: 1;
		border-radius: var(--radius);
		background: color-mix(in srgb, var(--art-dust-light) 38%, var(--surface));
		transition: background-color var(--dur-step) var(--ease);
	}

	a:hover {
		outline: 2px solid var(--second-ink);
		outline-offset: 1px;
	}

	.visited {
		background: var(--second-tint);
	}

	.spotless .visited {
		background: var(--art-lamp);
	}

	svg {
		display: block;
		width: 100%;
	}

	.dust {
		fill: var(--art-dust);
		stroke: var(--art-dust);
		stroke-linecap: round;
		stroke-width: 2.5;
		opacity: 0.75;
	}

	.shine {
		fill: none;
		stroke: var(--second-ink);
		stroke-linecap: round;
		stroke-width: 2;
		opacity: 0.55;
	}

	.spotless .shine {
		stroke: var(--art-white);
		opacity: 1;
	}

	.robot {
		--mascot: 125%;
		position: absolute;
		inset: auto -12% 8%;
		z-index: 1;
		display: block;
	}
</style>
