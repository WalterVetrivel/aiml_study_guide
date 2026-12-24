<script lang="ts">
	/** The worked examples of a unit as problems: the question first, and the solution when asked for */
	import { onDestroy, type Component } from 'svelte';
	import { BookOpen } from '@lucide/svelte';
	import { SITE_NAME, unitByNumber } from '#lib/data/nav';
	import type { ProblemGroup } from '#lib/data/problems.server';
	import UnitTabs from '#lib/components/pages/UnitTabs.svelte';
	import OnThisPage from '#lib/components/layout/OnThisPage.svelte';
	import { toc } from '#lib/components/layout/toc.svelte';
	import { href } from '#lib/paths';
	import ProblemBody from './ProblemBody.svelte';

	interface Props {
		number: number;
		groups: ProblemGroup[];
		/** File path to the worked example in it */
		bodies: Record<string, Component>;
	}

	let { number, groups, bodies }: Props = $props();
	const unit = $derived(unitByNumber(number));
	const total = $derived(groups.reduce((n, g) => n + g.problems.length, 0));

	let list: HTMLElement | undefined = $state();
	$effect(() => {
		if (list) toc.scan(list);
	});
	onDestroy(() => toc.clear());
</script>

<svelte:head>
	<title>Unit {number} worked problems | {SITE_NAME}</title>
	<meta
		name="description"
		content={`${total} worked problems with their solutions for Unit ${number}: ${unit.title}.`}
	/>
</svelte:head>

<div class="problems-page {unit.accent}">
	<UnitTabs base="/problems" current={number} label="Worked problems" />

	<header>
		<p class="tag filled">{total} worked problems</p>
		<h1>Unit {number}: {unit.title}</h1>
		<p>Try each problem on paper first. Then show the solution and compare your steps.</p>
	</header>

	<div class="layout">
		<div class="groups" bind:this={list}>
			{#each groups as group (group.id)}
				<section aria-labelledby={group.id}>
					<h2 id={group.id} data-toc-group="practise">{group.topic}</h2>
					{#each group.problems as problem (problem.slug)}
						<article class="card prose" aria-labelledby={problem.slug} data-toc-skip>
							<div class="head">
								<h3 id={problem.slug}>{problem.title}</h3>
								<a href={href(problem.path)}>
									<BookOpen size={16} aria-hidden="true" />
									See it in the topic<span class="visually-hidden">: {problem.title}</span>
								</a>
							</div>
							<ProblemBody Body={bodies[`/src/lib/examples/${unit.slug}/${problem.slug}.svx`]} />
						</article>
					{/each}
				</section>
			{/each}
		</div>
		<aside><OnThisPage /></aside>
	</div>
</div>

<style>
	.problems-page {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-5);
		padding-bottom: var(--space-6);
	}

	header {
		padding: var(--space-5);
		border: var(--border);
		border-radius: var(--radius-card);
		background: var(--surface);
		box-shadow: var(--shadow-card);
	}

	h1 {
		margin: var(--space-2) 0;
		font-size: var(--text-section);
	}

	.layout {
		display: grid;
		grid-template-columns: minmax(0, 1fr) var(--rightnav-width);
		gap: var(--space-6);
		align-items: start;
	}

	.groups {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-7);
	}

	section {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-4);
	}

	article {
		max-width: none;
		padding: var(--space-4) var(--space-5) var(--space-5);
	}

	.head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--space-1) var(--space-4);
	}

	h3 {
		margin: 0;
	}

	.head a {
		display: inline-flex;
		align-items: center;
		gap: var(--space-1);
		min-height: 32px;
		font-size: var(--text-small);
	}

	aside {
		position: sticky;
		top: calc(var(--topbar-height) + var(--space-4));
		max-height: calc(100dvh - var(--topbar-height) - var(--space-6));
		overflow-y: auto;
		scrollbar-width: thin;
		padding: var(--space-1);
	}

	@media (max-width: 1239px) {
		.layout {
			grid-template-columns: minmax(0, 1fr);
		}

		aside {
			display: none;
		}
	}

	@media (max-width: 639px) {
		article {
			padding: var(--space-4);
		}
	}
</style>
