<script lang="ts">
	import {
		Lightbulb,
		ListChecks,
		BookOpen,
		GraduationCap,
		Compass,
		BookMarked,
		Video
	} from '@lucide/svelte';
	import { toc, type TocGroup } from './toc.svelte';

	interface Props {
		onnavigate?: () => void;
	}

	let { onnavigate }: Props = $props();

	const groups: { key: TocGroup; label: string; icon: typeof BookOpen }[] = [
		{ key: 'learn', label: 'Learn', icon: BookOpen },
		{ key: 'revise', label: 'Revise', icon: Lightbulb },
		{ key: 'practise', label: 'Practise', icon: GraduationCap },
		{ key: 'explore', label: 'Explore further', icon: Compass }
	];

	const iconFor = (id: string) =>
		id === 'key-points'
			? Lightbulb
			: id === 'quiz'
				? ListChecks
				: id === 'further-reading'
					? BookMarked
					: id === 'related-videos'
						? Video
						: null;
</script>

<nav class="otp" aria-label="On this page">
	<p class="title">On this page</p>
	{#each groups as group (group.key)}
		{@const items = toc.items.filter((item) => item.group === group.key)}
		{#if items.length}
			<div class="group {group.key}">
				<p class="group-label">
					<group.icon size={16} aria-hidden="true" />
					{group.label}
				</p>
				<ul>
					{#each items as item (item.id)}
						{@const Icon = iconFor(item.id)}
						<li class:sub={item.level === 3}>
							<a
								href={`#${item.id}`}
								aria-current={toc.active === item.id ? 'location' : undefined}
								onclick={onnavigate}
							>
								{#if Icon}<Icon size={15} aria-hidden="true" />{/if}
								{item.text}
							</a>
						</li>
					{/each}
				</ul>
			</div>
		{/if}
	{/each}
</nav>

<style>
	.otp {
		font-size: var(--text-small);
	}

	.title {
		font-weight: 900;
		text-transform: uppercase;
		margin-bottom: var(--space-3);
	}

	.group + .group {
		margin-top: var(--space-4);
		padding-top: var(--space-3);
		border-top: var(--border);
	}

	.group-label {
		display: inline-flex;
		align-items: center;
		gap: var(--space-1);
		padding: 0 var(--space-2);
		margin-bottom: var(--space-2);
		border: var(--border-small);
		font-weight: 800;
		font-variant-caps: all-small-caps;
		letter-spacing: 0.05em;
		background: var(--accent);
		color: var(--on-block);
	}

	.revise .group-label {
		background: var(--unit-1);
	}

	.practise .group-label {
		background: var(--highlight);
	}

	.explore .group-label {
		background: var(--unit-4);
	}

	ul {
		list-style: none;
		margin: 0;
		padding: 0;
		border-left: var(--border);
	}

	li.sub a {
		padding-left: var(--space-5);
		font-weight: 400;
	}

	a {
		display: flex;
		align-items: center;
		gap: var(--space-1);
		padding: var(--space-1) var(--space-3);
		text-decoration: none;
		font-weight: 600;
		line-height: 1.35;
	}

	a[aria-current='location'] {
		background: var(--ink);
		color: var(--paper);
	}
</style>
