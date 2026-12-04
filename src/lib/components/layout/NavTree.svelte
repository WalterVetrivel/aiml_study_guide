<script lang="ts">
	import { page } from '$app/state';
	import { ChevronDown, ChevronRight, House } from '@lucide/svelte';
	import { extraLinks } from './extraLinks';
	import { units, topicsForUnit, topicPath } from '#lib/data/nav';
	import { href } from '#lib/paths';

	interface Props {
		/** Show only unit number blocks (collapsed desktop rail) */
		rail?: boolean;
		onnavigate?: () => void;
	}

	let { rail = false, onnavigate }: Props = $props();

	const path = $derived(page.url.pathname);
	const currentUnit = $derived(units.find((u) => path.includes(`/${u.slug}`))?.number);

	// Units start open when they hold the current page
	let open = $state<Record<number, boolean>>({});
	const isOpen = (n: number) => open[n] ?? n === currentUnit;
	const toggle = (n: number) => (open = { ...open, [n]: !isOpen(n) });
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
					{unit.number}
				</a>
			</li>
		{/each}
		{#each extraLinks as link, i (link.path)}
			<li class="extra" class:first={i === 0}>
				<a
					href={href(link.path)}
					title={link.label}
					aria-label={link.label}
					aria-current={path === href(link.path) ? 'true' : undefined}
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
						<span class="num" aria-hidden="true">{unit.number}</span>
						<span>{unit.short}</span>
					</a>
					<button
						type="button"
						class="expander"
						aria-expanded={expanded}
						aria-controls={`nav-unit-${unit.number}`}
						aria-label={`${expanded ? 'Hide' : 'Show'} Unit ${unit.number} topics`}
						onclick={() => toggle(unit.number)}
					>
						{#if expanded}<ChevronDown size={18} aria-hidden="true" />{:else}<ChevronRight
								size={18}
								aria-hidden="true"
							/>{/if}
					</button>
				</div>
				<ul id={`nav-unit-${unit.number}`} class="topics" hidden={!expanded}>
					{#each topicsForUnit(unit.number) as topic (topic.id)}
						{@const ready = topic.status === 'ready'}
						<li>
							{#if ready}
								<a
									href={href(topicPath(topic))}
									aria-current={path === href(topicPath(topic)) ? 'page' : undefined}
									onclick={onnavigate}
								>
									{topic.title}
								</a>
							{:else}
								<span class="soon" title="Coming soon">
									{topic.title}<span class="visually-hidden"> (coming soon)</span>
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
				<a
					class="plain"
					href={href(link.path)}
					aria-current={path === href(link.path) ? 'page' : undefined}
					onclick={onnavigate}
				>
					<link.icon size={20} aria-hidden="true" />
					{link.label}
				</a>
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
		text-decoration: none;
	}

	.tree > li + li {
		margin-top: var(--space-1);
	}

	.plain,
	.unit {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		padding: var(--space-2);
		font-weight: 700;
		border: var(--border-thin) solid transparent;
	}

	.plain[aria-current='page'],
	.unit[aria-current='page'] {
		border: var(--border-small);
		background: var(--accent);
		color: var(--on-block);
	}

	.unit-row {
		display: flex;
		align-items: stretch;
	}

	.unit {
		flex: 1;
		min-width: 0;
	}

	.num {
		display: grid;
		place-items: center;
		width: 28px;
		height: 28px;
		flex: none;
		background: var(--accent);
		color: var(--on-block);
		border: var(--border-small);
		font-weight: 900;
	}

	.expander {
		display: grid;
		place-items: center;
		width: 40px;
		border: 0;
		background: none;
		color: var(--ink);
		cursor: pointer;
	}

	.expander:hover {
		background: var(--surface-muted);
	}

	.topics {
		margin: var(--space-1) 0 var(--space-2) calc(var(--space-2) + 13px);
		border-left: var(--border);
	}

	.topics a,
	.soon {
		display: block;
		padding: var(--space-1) var(--space-3);
		font-size: var(--text-small);
		line-height: 1.35;
	}

	.topics a[aria-current='page'] {
		background: var(--accent);
		color: var(--on-block);
		font-weight: 700;
	}

	.soon {
		color: var(--ink-muted);
	}

	.soon::after {
		content: '';
		display: inline-block;
		width: 7px;
		height: 7px;
		margin-left: var(--space-2);
		border: var(--border-small);
		border-width: 1.5px;
		vertical-align: middle;
	}

	.divider {
		margin: var(--space-3) 0;
		border-top: var(--border);
	}

	.rail {
		display: grid;
		gap: var(--space-2);
		justify-items: center;
	}

	.rail a {
		display: grid;
		place-items: center;
		width: 40px;
		height: 40px;
		border: var(--border);
		background: var(--accent);
		color: var(--on-block);
		font-weight: 900;
	}

	.rail li:first-child a,
	.rail .extra a {
		background: var(--surface);
		color: var(--ink);
	}

	.rail .extra.first {
		margin-top: var(--space-3);
	}

	.rail a[aria-current='true'] {
		box-shadow: 3px 3px 0 0 var(--shadow-colour);
	}
</style>
