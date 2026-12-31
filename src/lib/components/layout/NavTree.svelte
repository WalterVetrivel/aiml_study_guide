<script lang="ts">
	import { untrack } from 'svelte';
	import { page } from '$app/state';
	import { ChevronRight, House } from '@lucide/svelte';
	import FolderIcon from '#lib/components/ui/FolderIcon.svelte';
	import { marker } from '#lib/components/ui/marker.svelte';
	import DisplaySettings from './DisplaySettings.svelte';
	import ThemeChoice from './ThemeChoice.svelte';
	import TopicStatus from '#lib/components/progress/TopicStatus.svelte';
	import { session } from '#lib/stores/session.svelte';
	import { study } from '#lib/stores/study.svelte';
	import {
		aboutLink,
		labsLink,
		progressLink,
		teacherLink,
		studyTools,
		unitLinks,
		type ExtraLink
	} from './extraLinks';
	import { topics, units, topicsForUnit, topicPath } from '#lib/data/nav';
	import { labPath, labs } from '#lib/data/labs';
	import { href } from '#lib/paths';

	interface Props {
		/** Show only icons (collapsed desktop rail) */
		rail?: boolean;
		onnavigate?: () => void;
	}

	let { rail = false, onnavigate }: Props = $props();
	// The sidebar and the phone menu are both on the page
	const uid = $props.id();

	const path = $derived(page.url.pathname);
	/** True on a page and on the pages in its folder */
	const inside = (folder: string) => `${path}/`.startsWith(`${href(folder)}/`);
	/** The quiz, revision sheet or question bank of a unit is shown under the unit, not under Study tools */
	const onUnitLink = (slug: string) => unitLinks(slug).some((link) => path === href(link.path));
	const currentUnit = $derived(
		units.find((u) => inside(`/${u.slug}`) || onUnitLink(u.slug))?.number
	);

	// Units start open when they hold the current page
	let open = $state<Record<number, boolean>>({});
	const isOpen = (n: number) => open[n] ?? n === currentUnit;
	const toggle = (n: number) => (open = { ...open, [n]: !isOpen(n) });

	const inLabs = $derived(inside('/labs'));
	let labsChoice = $state<boolean>();
	const labsOpen = $derived(labsChoice ?? inLabs);

	// A new page opens its own unit, or the labs, also when the reader closed it before
	$effect(() => {
		void path;
		untrack(() => {
			if (currentUnit) delete open[currentUnit];
			if (inLabs) labsChoice = undefined;
		});
	});

	const current = (to: string) =>
		path === href(to)
			? 'page'
			: inside(to) && !units.some((u) => onUnitLink(u.slug))
				? ('true' as const)
				: undefined;
</script>

{#if rail}
	<div class="rail">
		<ul>
			<li>
				<a
					href={href('/')}
					title="Home"
					aria-label="Home"
					aria-current={path === href('/') ? 'page' : undefined}
					onclick={onnavigate}
				>
					<House size={20} aria-hidden="true" />
				</a>
			</li>
			{@render icon(progressLink)}
			{#if session.user?.teacher}{@render icon(teacherLink)}{/if}
		</ul>
		<ul>
			{#each studyTools as link (link.path)}{@render icon(link)}{/each}
		</ul>
		<ul>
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
		</ul>
		<ul>{@render icon(labsLink)}</ul>
		<ul>
			<li><ThemeChoice rail /></li>
			<li class="both"><DisplaySettings rail /></li>
		</ul>
		<ul>{@render icon(aboutLink)}</ul>
	</div>
{:else}
	<div class="tree" {@attach marker('a[aria-current]', () => [path, open, labsOpen], '.fold')}>
		<ul>
			<li>
				<a
					class="item"
					href={href('/')}
					aria-current={path === href('/') ? 'page' : undefined}
					onclick={onnavigate}
				>
					<House size={20} aria-hidden="true" />
					<span>Home</span>
				</a>
			</li>
			<li>
				<a
					class="item"
					href={href(progressLink.path)}
					aria-current={current(progressLink.path)}
					onclick={onnavigate}
				>
					<progressLink.icon size={20} aria-hidden="true" />
					<span>{progressLink.label}</span>
					{#if study.cleared.size}
						<span class="tag done">
							{study.cleared.size}<span aria-hidden="true">/</span><span class="visually-hidden">
								&nbsp;of&nbsp;
							</span>{topics.length}
						</span>
					{/if}
				</a>
			</li>
			{#if session.user?.teacher}
				<li>
					<a
						class="item"
						href={href(teacherLink.path)}
						aria-current={current(teacherLink.path)}
						onclick={onnavigate}
					>
						<teacherLink.icon size={20} aria-hidden="true" />
						<span>{teacherLink.label}</span>
					</a>
				</li>
			{/if}
		</ul>

		<div class="section">
			<p id={`${uid}-tools`}>Study tools</p>
			<ul aria-labelledby={`${uid}-tools`}>
				{#each studyTools as link (link.path)}<li>{@render item(link)}</li>{/each}
			</ul>
		</div>

		<div class="section">
			<p id={`${uid}-units`}>Units</p>
			<ul aria-labelledby={`${uid}-units`}>
				{#each units as unit (unit.id)}
					{@const expanded = isOpen(unit.number)}
					<li class={unit.accent}>
						<div class="row">
							<a
								class="item"
								href={href(`/${unit.slug}`)}
								aria-current={path === href(`/${unit.slug}`) ? 'page' : undefined}
								onclick={onnavigate}
							>
								<FolderIcon size={24} open={expanded} />
								<span>{unit.short}</span>
							</a>
							{@render expander(
								expanded,
								`${uid}-unit-${unit.number}`,
								`Unit ${unit.number} topics`,
								() => toggle(unit.number)
							)}
						</div>
						<div
							id={`${uid}-unit-${unit.number}`}
							class="fold"
							class:open={expanded}
							inert={!expanded}
						>
							<ul>
								{#each topicsForUnit(unit.number) as topic (topic.id)}
									<li>
										{#if topic.status === 'ready'}
											<a
												class="item sub"
												href={href(topicPath(topic))}
												aria-current={path === href(topicPath(topic)) ? 'page' : undefined}
												onclick={onnavigate}
											>
												<span>{topic.title}</span>
												<TopicStatus {topic} size={16} />
											</a>
										{:else}
											<span class="item sub soon" title="Coming soon">
												<span>
													{topic.title}<span class="visually-hidden"> (coming soon)</span>
												</span>
											</span>
										{/if}
									</li>
								{/each}
								{#each unitLinks(unit.slug) as link, i (link.path)}
									<li class:apart={!i}>
										<a
											class="item sub"
											href={href(link.path)}
											aria-current={path === href(link.path) ? 'page' : undefined}
											onclick={onnavigate}
										>
											<link.icon size={16} aria-hidden="true" />
											<span>{link.label}</span>
										</a>
									</li>
								{/each}
							</ul>
						</div>
					</li>
				{/each}
			</ul>
		</div>

		<div class="section">
			<p id={`${uid}-labs-title`}>Labs</p>
			<ul aria-labelledby={`${uid}-labs-title`}>
				<li>
					<div class="row">
						<a
							class="item"
							href={href(labsLink.path)}
							aria-current={path === href(labsLink.path) ? 'page' : undefined}
							onclick={onnavigate}
						>
							<labsLink.icon size={20} aria-hidden="true" />
							<span>{labsLink.label}</span>
						</a>
						{@render expander(labsOpen, `${uid}-labs`, 'lab exercises', () => {
							labsChoice = !labsOpen;
						})}
					</div>
					<div id={`${uid}-labs`} class="fold" class:open={labsOpen} inert={!labsOpen}>
						<ul>
							{#each labs as lab (lab.slug)}
								<li>
									<a
										class="item sub"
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
					</div>
				</li>
			</ul>
		</div>

		<div class="section">
			<p>Display</p>
			<div class="display">
				<ThemeChoice />
				<DisplaySettings />
			</div>
		</div>

		<div class="section">
			<ul>
				<li>{@render item(aboutLink)}</li>
			</ul>
		</div>
	</div>
{/if}

{#snippet icon(link: ExtraLink)}
	<li>
		<a
			href={href(link.path)}
			title={link.label}
			aria-label={link.label}
			aria-current={current(link.path)}
			onclick={onnavigate}
		>
			<link.icon size={20} aria-hidden="true" />
		</a>
	</li>
{/snippet}

{#snippet item(link: ExtraLink)}
	<a class="item" href={href(link.path)} aria-current={current(link.path)} onclick={onnavigate}>
		<link.icon size={20} aria-hidden="true" />
		<span>{link.label}</span>
	</a>
{/snippet}

{#snippet expander(expanded: boolean, controls: string, what: string, onclick: () => void)}
	<button
		type="button"
		class="expander"
		aria-expanded={expanded}
		aria-controls={controls}
		aria-label={`${expanded ? 'Hide' : 'Show'} ${what}`}
		{onclick}
	>
		<ChevronRight size={18} aria-hidden="true" />
	</button>
{/snippet}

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

	.tree {
		position: relative;
	}

	.tree > :global(.marker) {
		border-radius: var(--radius);
		background: var(--accent-strong);
	}

	/* The same space on both sides of each line, whether the item above it is open or not */
	.section {
		margin-top: 20px;
		padding-top: 20px;
		border-top: var(--border);
	}

	.section > p {
		padding: 0 10px var(--space-2);
		color: var(--ink-muted);
		font-family: var(--font-head);
		font-size: var(--text-small);
		font-weight: 700;
	}

	.item {
		position: relative;
		display: flex;
		flex: 1;
		align-items: center;
		gap: 11px;
		min-width: 0;
		min-height: 44px;
		padding: 5px 10px;
		border-radius: var(--radius);
		font-weight: 500;
		line-height: 1.3;
		transition:
			background-color var(--dur-hover) var(--ease),
			color var(--dur-hover) var(--ease);
	}

	.item > :global(.lucide-icon) {
		flex: none;
		width: 24px;
	}

	.item > span {
		transition: transform var(--dur-hover) var(--ease);
	}

	a.item:not([aria-current]):hover {
		background: var(--accent);
	}

	a.item:not([aria-current]):hover > span {
		transform: translateX(calc(3px * var(--move)));
	}

	.item[aria-current] {
		background: var(--accent-strong);
		color: var(--on-strong);
	}

	.tree:global([data-marker]) .item[aria-current] {
		background: none;
	}

	/* Inside a fold, which cuts off what is outside it */
	.item:focus-visible,
	.expander:focus-visible {
		outline-offset: -3px;
	}

	.item[aria-current]:focus-visible {
		outline-color: var(--on-strong);
	}

	.sub {
		min-height: 34px;
		gap: 6px;
		font-size: var(--text-small);
		font-weight: 400;
	}

	.sub > :global(.lucide-icon) {
		width: 18px;
	}

	/* A line between the topics and what else the unit has */
	.apart {
		margin-top: 6px;
		padding-top: 6px;
		border-top: var(--border);
	}

	.sub[aria-current] {
		font-weight: 500;
	}

	.done {
		gap: 0;
		margin-left: auto;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}

	.item[aria-current] .done {
		background: var(--on-strong);
		color: var(--accent-strong);
	}

	.soon {
		color: var(--ink-muted);
	}

	.lab-no {
		flex: none;
		width: 2.2em;
		font-weight: 600;
	}

	.row {
		display: flex;
		gap: 2px;
	}

	.expander {
		position: relative;
		display: grid;
		place-items: center;
		width: 36px;
		border: 0;
		border-radius: var(--radius);
		background: none;
		color: var(--ink);
		cursor: pointer;
		transition: background-color var(--dur-hover) var(--ease);
	}

	.expander:hover {
		background: var(--accent);
	}

	.expander :global(.lucide-icon) {
		transition: transform var(--dur-step) var(--ease);
	}

	.expander[aria-expanded='true'] :global(.lucide-icon) {
		transform: rotate(90deg);
	}

	.fold {
		display: grid;
		grid-template-rows: 0fr;
		visibility: hidden;
		transition:
			grid-template-rows var(--dur-step) var(--ease),
			margin var(--dur-step) var(--ease),
			visibility var(--dur-step);
	}

	.fold > ul {
		min-height: 0;
		margin-left: 21px;
		padding-left: var(--space-2);
		overflow: hidden;
		border-left: var(--border);
	}

	.fold.open {
		grid-template-rows: 1fr;
		margin: 2px 0 var(--space-2);
		visibility: visible;
	}

	/* The last item of a section has no extra space under it, so both sides of the line match */
	.section > ul > li:last-child > .fold.open {
		margin-bottom: 0;
	}

	.display {
		display: grid;
		justify-items: start;
		gap: var(--space-3);
	}

	@media (forced-colors: active) {
		.item[aria-current] {
			outline: 2px solid Highlight;
			outline-offset: -2px;
		}
	}

	.rail ul {
		display: grid;
		gap: var(--space-1);
		justify-items: center;
	}

	.rail ul + ul {
		margin-top: var(--space-3);
		padding-top: var(--space-3);
		border-top: var(--border);
	}

	.both {
		display: grid;
		gap: var(--space-1);
	}

	.rail a {
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		border: 1px solid transparent;
		border-radius: var(--radius);
		transition: background-color var(--dur-hover) var(--ease);
	}

	.rail a:hover {
		background: var(--accent);
	}

	.rail a[aria-current] {
		border-color: var(--line-accent);
		background: var(--accent);
	}
</style>
