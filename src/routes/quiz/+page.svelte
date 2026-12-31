<script lang="ts">
	import { session } from '#lib/stores/session.svelte';
	import SavedNote from '#lib/components/student/SavedNote.svelte';
	import SignInPrompt from '#lib/components/student/SignInPrompt.svelte';
	import { ArrowRight, Settings2, Trash2, X } from '@lucide/svelte';
	import { SITE_NAME, type Unit } from '#lib/data/nav';
	import { attempts, best } from '#lib/stores/attempts.svelte';
	import { href } from '#lib/paths';
	import UnitList from '#lib/components/pages/UnitList.svelte';
	import PastAttempts from '#lib/components/quiz/PastAttempts.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	function note(unit: Unit) {
		const top = best(attempts.of(unit.slug));
		const count = `${data.counts[unit.number - 1]} questions`;
		return top ? `${count}. Your best score: ${top.score} out of ${top.total}.` : count;
	}

	let asking = $state(false);
	const all = $derived(data.counts.reduce((sum, n) => sum + n, 0));
</script>

<svelte:head>
	<title>Quizzes | {SITE_NAME}</title>
	<meta
		name="description"
		content="A quiz for each unit, and a custom quiz from the units you choose, with your earlier scores."
	/>
</svelte:head>

<div class="page">
	<h1>Quizzes</h1>
	<p class="lead">
		Take the quiz of one unit, or make a custom quiz from several units. Each topic page also has a
		short quiz of its own.
	</p>

	<SignInPrompt />

	<section aria-labelledby="unit-quizzes">
		<h2 id="unit-quizzes">Unit quizzes</h2>
		<UnitList base="/quiz" {note} />
	</section>

	<section aria-labelledby="custom">
		<h2 id="custom">Custom quiz</h2>
		<a class="card clickable custom" href={href('/quiz/custom')}>
			<span class="icon" aria-hidden="true"><Settings2 size={22} /></span>
			<span class="text">
				<span class="title">Make a custom quiz</span>
				<span>
					Choose your units, and 10, 20, 50 or 100 questions from the {all} in this guide.
				</span>
			</span>
			<ArrowRight size={20} aria-hidden="true" />
		</a>
	</section>

	<section aria-labelledby="attempts">
		<h2 id="attempts">Your attempts</h2>
		{#if attempts.list.length}
			<PastAttempts list={attempts.list} named />
			{#if session.user}
				<!-- Teachers follow these scores, so they cannot be deleted from here -->
			{:else if asking}
				<div class="sure" role="group" aria-label="Delete all attempts?">
					<p>Delete all {attempts.list.length} attempts? You cannot get them back.</p>
					<button
						type="button"
						class="btn"
						onclick={() => {
							attempts.clear();
							asking = false;
						}}
					>
						<Trash2 size={18} aria-hidden="true" /> Delete
					</button>
					<button type="button" class="btn" onclick={() => (asking = false)}>
						<X size={18} aria-hidden="true" /> Keep them
					</button>
				</div>
			{:else}
				<button type="button" class="btn" onclick={() => (asking = true)}>
					<Trash2 size={18} aria-hidden="true" /> Delete my attempts
				</button>
			{/if}
		{:else}
			<p>Your scores will show here when you finish a quiz.</p>
		{/if}
		<p class="note"><SavedNote /></p>
	</section>
</div>

<style>
	.page {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-5);
		padding: var(--space-4) 0 var(--space-6);
	}

	.lead {
		max-width: var(--measure);
	}

	section {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-3);
		margin-top: var(--space-3);
	}

	.sure {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2) var(--space-3);
	}

	section > .btn {
		justify-self: start;
	}

	.custom {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) auto;
		align-items: center;
		gap: var(--space-4);
		padding: var(--space-3) var(--space-4);
		color: var(--ink);
		text-decoration: none;
	}

	.icon {
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		border-radius: var(--radius);
		background: var(--second-tint);
	}

	.text {
		display: grid;
	}

	.title {
		color: var(--second-ink);
		font-family: var(--font-head);
		font-weight: 700;
	}

	.note {
		color: var(--ink-muted);
		font-size: var(--text-small);
	}
</style>
