<script lang="ts">
	/** For the reader: strongest and weakest topics, unit quizzes, and what is still to be studied */
	import { ArrowRight, ListChecks } from '@lucide/svelte';
	import { toClear } from '#lib/data/achievements';
	import { topicPath, topics, units, type Topic } from '#lib/data/nav';
	import { ENOUGH_TOPICS, topicStrength } from '#lib/data/strength';
	import { href } from '#lib/paths';
	import { attempts, best } from '#lib/stores/attempts.svelte';
	import { study } from '#lib/stores/study.svelte';

	const FEW = 5;
	const strength = $derived(topicStrength({ attempts: attempts.list }));
	const enough = $derived(strength.length >= ENOUGH_TOPICS);
	const strongest = $derived(strength.slice(0, 3));
	const weakest = $derived(strength.slice(-3).reverse().filter((t) => t.share < 1));
	const pct = (x: number) => `${Math.round(x * 100)}%`;

	const ready = topics.filter((t) => t.status === 'ready');
	const opened = (t: Topic) => study.visited.has(topicPath(t));
	const lists = $derived([
		{
			id: 'retry', title: 'Try the quiz again', none: strength.length ? 'Nothing here. You have cleared every quiz you have taken.' : 'Quizzes you take and do not clear will show here.',
			topics: ready.filter((t) => study.topic(t.id) && !study.cleared.has(t.id)), quiz: true
		},
		{
			id: 'untested', title: 'Opened, but no quiz yet', none: study.cleared.size ? 'Nothing here. You have taken the quiz of every topic you opened.' : 'Topics you open will show here until you take their quiz.',
			topics: ready.filter((t) => opened(t) && !study.topic(t.id)), quiz: true
		},
		{
			id: 'new', title: 'Not studied yet', none: 'Nothing here. You have opened every topic.',
			topics: ready.filter((t) => !opened(t) && !study.topic(t.id)), quiz: false
		}
	]);
	let all = $state<Record<string, boolean>>({});
	const note = (t: Topic) => {
		const r = study.topic(t.id);
		return r ? `Best ${r.score} of ${r.total}, needs ${toClear(r.total)}` : `Unit ${t.unit}`;
	};
</script>

<div class="grid">
	{#if enough}
		{#each [['Strongest topics', strongest], ['Weakest topics', weakest]] as const as [title, list] (title)}
			<div class="card">
				<h3>{title}</h3>
				<p class="hint">Your share of right answers in all attempts.</p>
				{#if list.length}
					<ul>
						{#each list as { topic, share, tries } (topic.id)}
							<li>
								<a href={href(topicPath(topic))}>{topic.title}</a>
								<strong>{pct(share)}</strong>
								<span class="meter" aria-hidden="true"><span style:width={pct(share)}></span></span>
								<small>{tries} {tries === 1 ? 'attempt' : 'attempts'}</small>
							</li>
						{/each}
					</ul>
				{:else}<p>None. Every answer has been right so far.</p>{/if}
			</div>
		{/each}
	{:else}
		<div class="card wide">
			<h3>Strongest and weakest topics</h3>
			<p>
				These show after you take the quizzes of {ENOUGH_TOPICS} different topics. You have taken {strength.length}.
			</p>
		</div>
	{/if}

	<div class="card wide">
		<h3>Unit quizzes</h3>
		<ul class="units">
			{#each units as unit (unit.id)}
				{@const top = best(attempts.of(unit.slug))}
				<li>
					<a href={href(`/quiz/${unit.slug}`)}><ListChecks size={16} aria-hidden="true" /> Unit {unit.number}</a>
					{#if top}
						<strong>{top.score} of {top.total}</strong>
						<small>{study.facts.unitQuizzes.has(unit.slug) ? 'Cleared' : `Needs ${toClear(top.total)}`}</small>
					{:else}<small>Not taken yet</small>{/if}
				</li>
			{/each}
		</ul>
	</div>
</div>

<div class="grid three">
	{#each lists as list (list.id)}
		<div class="card">
			<h3>{list.title} <span class="tag">{list.topics.length}</span></h3>
			{#if list.topics.length}
				<ul id={`todo-${list.id}`}>
					{#each all[list.id] ? list.topics : list.topics.slice(0, FEW) as topic (topic.id)}
						<li>
							<a href={`${href(topicPath(topic))}${list.quiz ? '#quiz' : ''}`}>{topic.title}</a>
							<ArrowRight size={16} aria-hidden="true" />
							<small>{note(topic)}</small>
						</li>
					{/each}
				</ul>
				{#if list.topics.length > FEW}
					<button type="button" class="btn" aria-expanded={!!all[list.id]} aria-controls={`todo-${list.id}`} onclick={() => (all[list.id] = !all[list.id])}>
						{all[list.id] ? 'Show fewer' : `Show all ${list.topics.length}`}
					</button>
				{/if}
			{:else}<p>{list.none}</p>{/if}
		</div>
	{/each}
</div>

<style>
	.grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-3); }
	.three { grid-template-columns: repeat(3, minmax(0, 1fr)); }
	.wide { grid-column: 1 / -1; }
	.card { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-2); padding: var(--space-4) var(--space-5); }
	h3 { display: flex; align-items: center; gap: var(--space-2); font-size: 1.125rem; }
	.hint, small { color: var(--ink-muted); font-size: var(--text-small); }
	ul { margin: 0; padding: 0; list-style: none; }
	li { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 2px var(--space-3); align-items: center; margin: 0; padding: var(--space-2) 0; line-height: 1.35; }
	li + li { border-top: var(--border-small); }
	li > :global(svg) { color: var(--ink-muted); }
	li a { font-weight: 500; }
	.btn { justify-self: start; }
	.meter { height: 8px; border-radius: 4px; background: color-mix(in srgb, var(--series-1) 20%, transparent); overflow: hidden; }
	.meter span { display: block; height: 100%; border-radius: 4px; background: var(--series-1); }
	.units { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: var(--space-3); }
	.units li, .units li + li { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; border: 0; }
	.units a { display: inline-flex; align-items: center; gap: 6px; }
	.units strong { font-family: var(--font-head); font-size: 1.25rem; }
	@media (max-width: 1099px) { .three { grid-template-columns: minmax(0, 1fr); } }
	@media (max-width: 699px) {
		.grid { grid-template-columns: minmax(0, 1fr); }
		.card { padding: var(--space-4); }
		.units { grid-template-columns: repeat(2, minmax(0, 1fr)); }
	}
</style>
