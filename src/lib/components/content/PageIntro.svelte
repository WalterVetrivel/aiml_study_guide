<script lang="ts">
	/**
	 * The top of a topic or lab page: what it covers, what the reader can do after
	 * it, and links to its sections and study tools.
	 */
	import type { Snippet } from 'svelte';
	import { page } from '$app/state';
	import {
		BookMarked,
		FilePenLine,
		FileQuestionMark,
		GraduationCap,
		Gamepad2,
		KeyRound,
		ListChecks,
		Sigma,
		Target
	} from '@lucide/svelte';
	import { isLong } from '#lib/questions/bank';

	interface Props {
		title: string;
		intro?: string;
		outcomes?: string[];
		outline?: PageOutline;
		/** The page ends with Further reading */
		reading?: boolean;
		/** The page has games */
		games?: boolean;
		tag?: string;
		/** Links under the introduction, for labs */
		children?: Snippet;
	}

	let {
		title,
		intro,
		outcomes = [],
		outline,
		reading = false,
		games = false,
		tag,
		children
	}: Props = $props();

	const questions = $derived(page.data.examQuestions ?? []);
	const tools = $derived(
		[
			{ id: 'key-points', label: 'Key points', icon: KeyRound, on: outline?.keyPoints },
			{ id: 'formulas', label: 'Formulas', icon: Sigma, on: outline?.formulas },
			{
				id: 'part-a-questions',
				label: 'Part A questions',
				icon: FileQuestionMark,
				on: questions.some((q) => !isLong(q.id))
			},
			{
				id: 'part-b-questions',
				label: 'Part B questions',
				icon: FilePenLine,
				on: questions.some((q) => isLong(q.id))
			},
			{ id: 'quiz', label: 'Quick quiz', icon: ListChecks, on: outline?.quiz },
			{ id: 'games', label: 'Games', icon: Gamepad2, on: games },
			{ id: 'further-reading', label: 'Further reading', icon: BookMarked, on: reading }
		].filter((tool) => tool.on)
	);
</script>

<header class="header">
	{#if tag}<p class="tag filled">{tag}</p>{/if}
	<h1>{title}</h1>
	{#if intro}<p class="lede">{intro}</p>{/if}
	{@render children?.()}

	{#if outcomes.length}
		<section class="outcomes" aria-labelledby="outcomes">
			<h2 id="outcomes">After this page you can</h2>
			<ul>
				{#each outcomes as outcome (outcome)}
					<li><Target size={18} aria-hidden="true" /><span>{outcome}</span></li>
				{/each}
			</ul>
		</section>
	{/if}

	{#if outline && outline.sections.length + tools.length}
		<nav class="card contents" aria-label="Sections">
			{#if outline.sections.length}
				<p class="label">On this page</p>
				<ol>
					{#each outline.sections as section (section.id)}
						<li><a href={`#${section.id}`}><span>{section.text}</span></a></li>
					{/each}
				</ol>
			{/if}
			{#if tools.length}
				<div class="tools">
					<p><GraduationCap size={20} aria-hidden="true" /> Study tools</p>
					{#each tools as tool (tool.id)}
						<a class="chip" href={`#${tool.id}`}>
							<tool.icon size={18} aria-hidden="true" />
							{tool.label}
						</a>
					{/each}
				</div>
			{/if}
		</nav>
	{/if}
</header>

<style>
	.header {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 20px;
		margin-bottom: var(--space-7);
	}

	.tag {
		justify-self: start;
		margin-bottom: calc(-1 * var(--space-2));
	}

	h1 {
		font-size: clamp(1.75rem, 4vw, 2.5rem);
		line-height: 1.12;
	}

	.lede {
		max-width: 68ch;
		color: var(--ink-muted);
		font-size: 1.1875rem;
		line-height: 1.55;
	}

	.outcomes {
		padding: 18px 22px 20px;
		border-radius: var(--radius);
		background: var(--accent);
	}

	.outcomes h2 {
		margin-bottom: 10px;
		color: var(--accent-ink);
		font-size: var(--text-body);
		font-weight: 700;
		letter-spacing: 0;
	}

	ul,
	ol {
		list-style: none;
		margin: 0;
		padding: 0;
	}

	.outcomes ul {
		display: grid;
		gap: 7px;
	}

	.outcomes li {
		display: flex;
		gap: 11px;
	}

	.outcomes li :global(svg) {
		flex: none;
		margin-top: 4px;
		color: var(--accent-ink);
		transition: transform var(--dur-play) var(--spring);
	}

	.outcomes li:hover :global(svg) {
		transform: scale(calc(1 + 0.25 * var(--move)));
	}

	.contents {
		padding: 18px 22px;
	}

	.label {
		margin-bottom: var(--space-2);
		font-weight: 600;
	}

	ol {
		columns: 2;
		column-gap: var(--space-6);
		counter-reset: section;
	}

	ol li {
		counter-increment: section;
		display: flex;
		break-inside: avoid;
	}

	ol li::before {
		content: counter(section) '.';
		flex: none;
		width: 1.6em;
		padding: 5px 0;
		color: var(--ink-muted);
	}

	ol a {
		padding: 5px 0;
		text-decoration: none;
	}

	/*
	 * Both lines are backgrounds of the text, at the same height: a thin one, and a
	 * thick one that is drawn over it from left to right under the pointer.
	 */
	ol a span {
		padding-bottom: 3px;
		background:
			linear-gradient(currentColor, currentColor) 0 100% / 0 2px no-repeat,
			linear-gradient(var(--underline), var(--underline)) 0 100% / 100% 1px no-repeat;
		transition: background-size var(--dur-play) var(--ease);
		--underline: color-mix(in srgb, currentColor 45%, transparent);
	}

	ol a:hover span {
		background-size:
			100% 2px,
			100% 1px;
	}

	.tools {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px;
	}

	ol + .tools {
		margin-top: 14px;
		padding-top: var(--space-4);
		border-top: 1px dashed var(--line-control);
	}

	.tools p {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		margin-right: var(--space-1);
		color: var(--second-ink);
		font-weight: 700;
	}

	.chip {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		min-height: 44px;
		padding: 0 14px;
		border-radius: var(--radius);
		background: var(--second-tint);
		color: var(--ink);
		font-weight: 500;
		text-decoration: none;
		transition:
			background-color var(--dur-hover) var(--ease),
			color var(--dur-hover) var(--ease),
			box-shadow var(--dur-hover) var(--ease),
			transform var(--dur-hover) var(--ease);
	}

	.chip :global(svg) {
		color: var(--second-ink);
	}

	.chip:hover {
		background: var(--second-strong);
		box-shadow: var(--shadow-lift);
		color: var(--on-strong);
		transform: translateY(calc(-2px * var(--move)));
	}

	.chip:hover :global(svg) {
		color: inherit;
	}

	.chip:active {
		transform: scale(calc(1 - 0.04 * var(--move)));
	}

	@media (max-width: 699px) {
		.lede {
			font-size: 1.0625rem;
		}

		.outcomes,
		.contents {
			padding-inline: var(--space-4);
		}

		ol {
			columns: 1;
		}
	}

	/* Long words such as "representation" must fit on the smallest phones */
	@media (max-width: 399px) {
		h1 {
			font-size: var(--text-section);
		}
	}
</style>
