<script lang="ts">
	import { page } from '$app/state';
	import { ChevronDown, ChevronRight, FileText, House } from '@lucide/svelte';
	import FolderIcon from '#lib/components/ui/FolderIcon.svelte';
	import { extraLinks } from './extraLinks';
	import { units, topicsForUnit, topicPath } from '#lib/data/nav';
	import { labPath, labs } from '#lib/data/labs';
	import { href } from '#lib/paths';

	interface Props {
		/** Show only unit number blocks (collapsed desktop rail) */
		rail?: boolean;
		onnavigate?: () => void;
	}

	let { rail = false, onnavigate }: Props = $props();
	// The sidebar and the phone menu are both on the page
	const uid = $props.id();

	const path = $derived(page.url.pathname);
	const currentUnit = $derived(
		units.find((u) => `${path}/`.startsWith(`${href(`/${u.slug}`)}/`))?.number
	);

	// Units start open when they hold the current page
	let open = $state<Record<number, boolean>>({});
	const isOpen = (n: number) => open[n] ?? n === currentUnit;
	const toggle = (n: number) => (open = { ...open, [n]: !isOpen(n) });

	/** True on a page and on the pages in its folder */
	const inside = (folder: string) => `${path}/`.startsWith(`${href(folder)}/`);
	const inLabs = $derived(inside('/labs'));
	let labsChoice = $state<boolean>();
	const labsOpen = $derived(labsChoice ?? inLabs);
</script>

{#if rail}
	<ul class="rail">
		<li>
			<a href={href('/')} title="Home" aria-label="Home" onclick={onnavigate}>
				<House size={20} aria-hidden="true" />
			</a>
		</li>
		{#each units as unit (unit.id)}
			<li class={unit.accent}>
				<a
					href={href(`/${unit.slug}`)}
					title={`Unit ${unit.number}: ${unit.title}`}
					aria-label={`Unit ${unit.number}: ${unit.title}`}
					aria-current={currentUnit === unit.number ? 'true' : undefined}
					onclick={onnavigate}
				>
					<FolderIcon size={34} mark={unit.number} />
				</a>
			</li>
		{/each}
		{#each extraLinks as link, i (link.path)}
			<li class="extra" class:first={i === 0}>
				<a
					href={href(link.path)}
					title={link.label}
					aria-label={link.label}
					aria-current={inside(link.path) ? 'true' : undefined}
					onclick={onnavigate}
				>
					<link.icon size={20} aria-hidden="true" />
				</a>
			</li>
		{/each}
	</ul>
{:else}
	<ul class="tree">
		<li>
			<a
				class="plain"
				href={href('/')}
				aria-current={path === href('/') ? 'page' : undefined}
				onclick={onnavigate}
			>
				<House size={20} aria-hidden="true" />
				Home
			</a>
		</li>
		{#each units as unit (unit.id)}
			{@const expanded = isOpen(unit.number)}
			<li class={unit.accent}>
				<div class="unit-row">
					<a
						class="unit"
						href={href(`/${unit.slug}`)}
						aria-current={path === href(`/${unit.slug}`) ? 'page' : undefined}
						onclick={onnavigate}
					>
						<FolderIcon size={24} open={expanded} />
						<span>{unit.short}</span>
					</a>
					<button
						type="button"
						class="expander"
						aria-expanded={expanded}
						aria-controls={`${uid}-unit-${unit.number}`}
						aria-label={`${expanded ? 'Hide' : 'Show'} Unit ${unit.number} topics`}
						onclick={() => toggle(unit.number)}
					>
						{#if expanded}<ChevronDown size={18} aria-hidden="true" />{:else}<ChevronRight
								size={18}
								aria-hidden="true"
							/>{/if}
					</button>
				</div>
				<ul id={`${uid}-unit-${unit.number}`} class="topics" hidden={!expanded}>
					{#each topicsForUnit(unit.number) as topic (topic.id)}
						{@const ready = topic.status === 'ready'}
						<li>
							{#if ready}
								<a
									href={href(topicPath(topic))}
									aria-current={path === href(topicPath(topic)) ? 'page' : undefined}
									onclick={onnavigate}
								>
									<FileText size={16} aria-hidden="true" />
									<span>{topic.title}</span>
								</a>
							{:else}
								<span class="soon" title="Coming soon">
									<FileText size={16} aria-hidden="true" />
									<span>{topic.title}<span class="visually-hidden"> (coming soon)</span></span>
								</span>
							{/if}
						</li>
					{/each}
				</ul>
			</li>
		{/each}
		<li class="divider" aria-hidden="true"></li>
		{#each extraLinks as link (link.path)}
			<li>
				<div class="unit-row">
					<a
						class="plain"
						href={href(link.path)}
						aria-current={path === href(link.path)
							? 'page'
							: inside(link.path)
								? 'true'
								: undefined}
						onclick={onnavigate}
					>
						<link.icon size={20} aria-hidden="true" />
						{link.label}
					</a>
					{#if link.path === '/labs'}
						<button
							type="button"
							class="expander"
							aria-expanded={labsOpen}
							aria-controls={`${uid}-labs`}
							aria-label={`${labsOpen ? 'Hide' : 'Show'} lab exercises`}
							onclick={() => (labsChoice = !labsOpen)}
						>
							{#if labsOpen}<ChevronDown size={18} aria-hidden="true" />{:else}<ChevronRight
									size={18}
									aria-hidden="true"
								/>{/if}
						</button>
					{/if}
				</div>
				{#if link.path === '/labs'}
					<ul id={`${uid}-labs`} class="topics" hidden={!labsOpen}>
						{#each labs as lab (lab.slug)}
							<li>
								<a
									href={href(labPath(lab))}
									aria-current={path === href(labPath(lab)) ? 'page' : undefined}
									onclick={onnavigate}
								>
									<span class="lab-no">{lab.no}</span>
									<span>{lab.title}</span>
								</a>
							</li>
						{/each}
					</ul>
				{/if}
			</li>
		{/each}
	</ul>
{/if}

<style>
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}

	a {
		color: var(--ink);
		text-decoration: none;
	}

	.tree a,
	.soon {
		display: flex;
		align-items: center;
		gap: 10px;
		border-radius: var(--radius);
		line-height: 1.3;
	}

	.tree > li + li {
		margin-top: 2px;
	}

	.plain,
	.unit {
		min-height: 44px;
		padding: var(--space-1) var(--space-2);
		font-weight: 500;
	}

	.plain :global(svg) {
		width: 24px;
		flex: none;
	}

	.tree a:hover {
		background: var(--accent);
	}

	.tree a[aria-current] {
		background: var(--accent-strong);
		color: var(--on-strong);
		font-weight: 500;
	}

	.unit-row {
		display: flex;
		align-items: stretch;
	}

	.unit-row > a {
		flex: 1;
		min-width: 0;
	}

	.expander {
		display: grid;
		place-items: center;
		width: 36px;
		border: 0;
		border-radius: var(--radius);
		background: none;
		color: var(--ink);
		cursor: pointer;
	}

	.expander:hover {
		background: var(--accent);
	}

	.topics {
		margin: 2px 0 var(--space-2) 20px;
	}

	.topics a,
	.soon {
		min-height: 32px;
		padding: 5px var(--space-2);
		font-size: var(--text-small);
	}

	.topics :global(svg) {
		flex: none;
	}

	.soon {
		color: var(--ink-muted);
	}

	.lab-no {
		flex: none;
		width: 2.2em;
		font-weight: 600;
	}

	.divider {
		margin: var(--space-3) 0;
		border-top: var(--border);
	}

	.rail {
		display: grid;
		gap: var(--space-1);
		justify-items: center;
	}

	.rail a {
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		border: 1px solid transparent;
		border-radius: var(--radius);
	}

	.rail a:hover {
		background: var(--accent);
	}

	.rail .extra.first {
		margin-top: var(--space-3);
	}

	.rail a[aria-current='true'] {
		border-color: var(--accent-ink);
		background: var(--accent);
	}
</style>
