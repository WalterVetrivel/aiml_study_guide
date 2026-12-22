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
		padding: var(--space-3);
		border: var(--border);
		border-radius: var(--radius);
		background: var(--surface);
		font-size: var(--text-small);
	}

	.title {
		padding: 0 var(--space-2);
		margin-bottom: var(--space-2);
		font-size: var(--text-body);
		font-weight: 600;
	}

	.group + .group {
		margin-top: var(--space-3);
		padding-top: var(--space-3);
		border-top: var(--border);
	}

	.group-label {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 1px var(--space-2);
		margin-bottom: var(--space-1);
		border-radius: var(--radius);
		background: var(--green-tint);
		font-weight: 500;
	}

	.revise .group-label {
		background: var(--note);
	}

	.practise .group-label,
	.explore .group-label {
		background: var(--blue-tint);
	}

	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}

	a {
		display: flex;
		align-items: center;
		gap: 6px;
		padding: 5px var(--space-2);
		border-radius: var(--radius);
		color: var(--ink);
		font-weight: 500;
		line-height: 1.35;
		text-decoration: none;
	}

	li.sub a {
		padding-left: var(--space-5);
		color: var(--ink-muted);
		font-weight: 400;
	}

	a:hover {
		background: var(--surface-muted);
		color: var(--ink);
	}

	a[aria-current='location'],
	li.sub a[aria-current='location'] {
		background: var(--accent);
		color: var(--ink);
	}
</style>
