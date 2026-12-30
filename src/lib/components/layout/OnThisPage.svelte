<script lang="ts">
	import {
		BookMarked,
		BookOpen,
		FilePenLine,
		FileQuestionMark,
		Gamepad2,
		GraduationCap,
		KeyRound,
		Lightbulb,
		ListChecks,
		Sigma
	} from '@lucide/svelte';
	import { marker } from '#lib/components/ui/marker.svelte';
	import { toc, type TocGroup } from './toc.svelte';

	interface Props {
		onnavigate?: () => void;
	}

	let { onnavigate }: Props = $props();

	const groups: { key: TocGroup; label?: string; icon?: typeof BookOpen }[] = [
		{ key: 'page' },
		{ key: 'learn', label: 'Learn', icon: BookOpen },
		{ key: 'revise', label: 'Revise', icon: Lightbulb },
		{ key: 'practise', label: 'Practise', icon: GraduationCap }
	];

	const icons: Record<string, typeof BookOpen> = {
		'key-points': KeyRound,
		formulas: Sigma,
		'part-a-questions': FileQuestionMark,
		'part-b-questions': FilePenLine,
		quiz: ListChecks,
		games: Gamepad2,
		'further-reading': BookMarked
	};
</script>

<nav class="otp" aria-label="On this page">
	<p class="title">On this page</p>
	{#each groups as group (group.key)}
		{@const items = toc.items.filter((item) => item.group === group.key)}
		{#if items.length}
			<div class="group {group.key}">
				{#if group.label}
					<p class="group-label">
						<group.icon size={18} aria-hidden="true" />
						{group.label}
					</p>
				{/if}
				<div class="line" {@attach marker('a[aria-current]', () => toc.active)}>
					<ul>
						{#each items as item (item.id)}
							{@const Icon = icons[item.id]}
							<li>
								<a
									href={`#${item.id}`}
									aria-current={toc.active === item.id ? 'location' : undefined}
									onclick={onnavigate}
								>
									{#if Icon}<Icon size={18} aria-hidden="true" />{/if}
									<span>{item.text}</span>
								</a>
							</li>
						{/each}
					</ul>
				</div>
			</div>
		{/if}
	{/each}
</nav>

<style>
	.title {
		margin-bottom: 14px;
		font-family: var(--font-head);
		font-size: 1.0625rem;
		font-weight: 700;
	}

	.group {
		--tone: var(--second-ink);
		--wash: var(--second-tint);
	}

	.learn {
		--tone: var(--first-ink);
		--wash: var(--first-tint);
	}

	.group + .group {
		margin-top: 20px;
		padding-top: 20px;
		border-top: var(--border);
	}

	.group-label {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		margin-bottom: var(--space-2);
		color: var(--tone);
		font-size: var(--text-small);
		font-weight: 700;
	}

	.line {
		position: relative;
		margin-left: var(--space-2);
	}

	.line::before {
		content: '';
		position: absolute;
		inset: 0 auto 0 0;
		width: 1px;
		background: var(--edge);
		opacity: 0.55;
	}

	/* The background of a link under the pointer goes behind the line and the marker */
	.line::before,
	.line > :global(.marker) {
		z-index: 1;
	}

	/* Only its left edge shows, over the line */
	.line > :global(.marker) {
		margin-left: -1px;
		border-left: 3px solid var(--tone);
	}

	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}

	a {
		position: relative;
		display: flex;
		align-items: center;
		gap: 10px;
		min-height: 40px;
		padding: 7px 10px 7px 18px;
		color: var(--ink-muted);
		font-size: 0.9375rem;
		line-height: 1.35;
		text-decoration: none;
		transition:
			color var(--dur-hover) var(--ease),
			background-color var(--dur-hover) var(--ease),
			padding var(--dur-hover) var(--ease);
	}

	a :global(svg) {
		flex: none;
	}

	a:hover {
		padding-left: calc(18px + 4px * var(--move));
		background: var(--wash);
		color: var(--ink);
	}

	a[aria-current] {
		color: var(--tone);
		font-weight: 600;
	}

	a:focus-visible {
		outline-offset: -3px;
	}

	@media (max-width: 1239px) {
		a {
			min-height: 44px;
		}
	}
</style>
