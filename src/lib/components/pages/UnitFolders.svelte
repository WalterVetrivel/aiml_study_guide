<script lang="ts">
	/**
	 * The units as folders. Choosing a folder shows its topics below; the unit's
	 * title there links to the unit page. The folders are tabs, so the arrow keys
	 * move between them.
	 */
	import { tick } from 'svelte';
	import { ArrowRight, FileText } from '@lucide/svelte';
	import FolderIcon from '#lib/components/ui/FolderIcon.svelte';
	import { units, topicsForUnit, topicPath } from '#lib/data/nav';
	import { unitLinks } from '#lib/components/layout/extraLinks';
	import { settings } from '#lib/stores/settings.svelte';
	import { href } from '#lib/paths';

	const uid = $props.id();
	let chosen = $state(0);
	/** The first panel is there from the start, so it does not move */
	let moved = $state(false);
	const tabs: HTMLButtonElement[] = $state([]);
	const panels: HTMLElement[] = $state([]);

	async function choose(i: number) {
		moved = true;
		chosen = i;
		await tick();
		// On a phone the topics can be below the screen
		panels[i]?.scrollIntoView({
			block: 'nearest',
			behavior: settings.reduceMotion ? 'auto' : 'smooth'
		});
	}

	function onkeydown(e: KeyboardEvent) {
		const last = units.length - 1;
		const target = {
			ArrowRight: chosen === last ? 0 : chosen + 1,
			ArrowLeft: chosen === 0 ? last : chosen - 1,
			Home: 0,
			End: last
		}[e.key];
		if (target === undefined) return;
		e.preventDefault();
		moved = true;
		chosen = target;
		tabs[target]?.focus();
	}
</script>

<div class="window" class:moved>
	<div class="folders" role="tablist" aria-labelledby="units">
		{#each units as unit, i (unit.id)}
			<button
				type="button"
				role="tab"
				id={`${uid}-tab-${unit.number}`}
				class="folder {unit.accent}"
				aria-selected={chosen === i}
				aria-controls={`${uid}-panel-${unit.number}`}
				tabindex={chosen === i ? 0 : -1}
				bind:this={tabs[i]}
				onclick={() => choose(i)}
				{onkeydown}
			>
				<FolderIcon size={76} open={chosen === i} />
				<span class="number">Unit {unit.number}</span>
				<span class="short">{unit.short}</span>
			</button>
		{/each}
	</div>

	{#each units as unit, i (unit.id)}
		{@const topics = topicsForUnit(unit.number)}
		<div
			class="panel {unit.accent}"
			role="tabpanel"
			id={`${uid}-panel-${unit.number}`}
			aria-labelledby={`${uid}-tab-${unit.number}`}
			hidden={chosen !== i}
			bind:this={panels[i]}
		>
			<div class="head">
				<h3>
					<a href={href(`/${unit.slug}`)}>
						Unit {unit.number}: {unit.title}
						<ArrowRight size={18} aria-hidden="true" />
					</a>
				</h3>
				<span class="tag filled">{topics.length} topics</span>
			</div>
			<p class="summary">{unit.summary}</p>
			<ul>
				{#each topics as topic (topic.id)}
					<li>
						{#if topic.status === 'ready'}
							<a class="topic" href={href(topicPath(topic))}>
								<FileText size={18} aria-hidden="true" />
								<span>{topic.title}</span>
							</a>
						{:else}
							<span class="topic soon">
								<FileText size={18} aria-hidden="true" />
								<span>{topic.title}</span>
								<span class="when">Coming soon</span>
							</span>
						{/if}
					</li>
				{/each}
			</ul>
			<div class="links">
				{#each unitLinks(unit.slug) as link (link.path)}
					<a class="btn" href={href(link.path)}>
						<link.icon size={18} aria-hidden="true" />
						<span><span class="visually-hidden">Unit {unit.number}: </span>{link.label}</span>
					</a>
				{/each}
			</div>
		</div>
	{/each}
</div>

<style>
	.window {
		border: var(--border);
		border-radius: var(--radius-card);
		background: var(--surface);
		box-shadow: var(--shadow-card);
	}

	.folders {
		display: grid;
		grid-template-columns: repeat(5, minmax(0, 1fr));
		gap: var(--space-2);
		padding: var(--space-4);
		border-bottom: var(--border);
	}

	.folder {
		display: grid;
		justify-items: center;
		align-content: start;
		gap: 2px;
		padding: var(--space-4) var(--space-2) var(--space-3);
		border: 1px solid transparent;
		border-radius: var(--radius);
		background: none;
		color: var(--ink);
		font: inherit;
		line-height: 1.3;
		cursor: pointer;
		transition:
			background-color var(--dur-hover) var(--ease),
			border-color var(--dur-hover) var(--ease),
			transform var(--dur-hover) var(--ease);
	}

	.folder > :global(svg) {
		transition: transform var(--dur-play) var(--spring);
	}

	.folder:hover > :global(svg) {
		transform: translateY(calc(-4px * var(--move))) scale(calc(1 + 0.05 * var(--move)));
	}

	.folder:active {
		transform: scale(calc(1 - 0.03 * var(--move)));
	}

	.folder:hover {
		background: var(--accent);
	}

	.folder[aria-selected='true'] {
		border-color: var(--accent-ink);
		background: var(--accent);
	}

	.number {
		margin-top: var(--space-2);
		font-weight: 600;
	}

	.panel {
		padding: var(--space-4) var(--space-5) var(--space-5);
		scroll-margin-block: calc(var(--topbar-height) + var(--space-4)) var(--space-4);
	}

	/* The panel of the chosen folder comes up as it opens */
	.moved .panel {
		animation: rise var(--dur-step) var(--ease);
	}

	.head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-1) var(--space-3);
	}

	h3 a {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		min-height: 32px;
	}

	h3 :global(svg) {
		flex: none;
	}

	.summary {
		color: var(--ink-muted);
	}

	ul {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr));
		gap: 0 var(--space-5);
		list-style: none;
		margin: var(--space-3) 0 0;
		padding: 0;
	}

	li {
		border-top: var(--border);
	}

	.topic {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		min-height: 44px;
		padding: var(--space-1) var(--space-2);
		border-radius: var(--radius);
		font-weight: 500;
		line-height: 1.3;
		text-decoration: none;
		transition:
			background-color var(--dur-hover) var(--ease),
			transform var(--dur-hover) var(--ease);
	}

	.topic :global(svg) {
		flex: none;
	}

	a.topic:hover {
		transform: translateX(calc(4px * var(--move)));
		background: var(--accent);
	}

	.soon {
		color: var(--ink-muted);
		font-weight: 400;
	}

	.links {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
		margin-top: var(--space-3);
		padding-top: var(--space-4);
		border-top: var(--border);
	}

	.when {
		margin-left: auto;
		font-size: var(--text-small);
		white-space: nowrap;
	}

	@media (max-width: 759px) {
		.folders {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.panel {
			padding-inline: var(--space-4);
		}
	}
</style>
