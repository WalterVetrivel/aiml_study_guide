<script lang="ts">
	/** Everything about one student */
	import {
		ArrowLeft,
		Gamepad2,
		GraduationCap,
		ListChecks,
		Mail,
		Target,
		TrendingUp,
		Trophy
	} from '@lucide/svelte';
	import AchievementMedal from '#lib/components/progress/AchievementMedal.svelte';
	import { achievements } from '#lib/data/achievements';
	import { topics, topicsForUnit, units } from '#lib/data/nav';
	import { games } from '#lib/games/games';
	import { batchName, sectionsOf, type Dept, type Place } from '#lib/account/college';
	import {
		ago,
		allBatches,
		averageBest,
		clearedCount,
		earnedCount,
		ENOUGH_TOPICS,
		groupOf,
		isQuiet,
		lastQuiz,
		pct,
		topicStrength,
		type Student
	} from './students';

	import StatCard from './StatCard.svelte';

	let {
		student,
		onback,
		onmove
	}: { student: Student; onback: () => void; onmove: (place: Place) => void } = $props();
	const strength = $derived(topicStrength(student));
	const enough = $derived(strength.length >= ENOUGH_TOPICS);
	const triesOf = (id: string) => student.attempts.filter((a) => a.quiz === id);
	const date = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' });
	const earned = $derived(
		achievements
			.filter((a) => student.study.earned[a.id])
			.sort((a, b) => student.study.earned[b.id] - student.study.earned[a.id])
	);
	const played = $derived(games.filter((g) => student.plays[g.id]));
	const groups = Object.entries(sectionsOf).flatMap(([d, list]) => list.map((s) => `${d} ${s}`));
	const place = $derived({ batch: student.batch, dept: student.dept, section: student.section });
	let heading: HTMLElement;
	$effect(() => heading.focus({ preventScroll: true }));
</script>

<button type="button" class="btn back" onclick={onback}>
	<ArrowLeft size={18} aria-hidden="true" /> All students
</button>

<header>
	<div>
		<h2 tabindex="-1" bind:this={heading}>{student.name}</h2>
		<p><Mail size={16} aria-hidden="true" /> {student.email}</p>
		<p class:quiet={isQuiet(student)}>
			{student.attempts.length
				? `Last quiz: ${ago(lastQuiz(student)).replace(/^[TY]/, (c) => c.toLowerCase())}`
				: 'No quiz yet'}
		</p>
	</div>
	<div class="place">
		<label>
			Batch
			<select
				value={String(student.batch)}
				onchange={(e) => onmove({ ...place, batch: Number(e.currentTarget.value) })}
			>
				{#each allBatches as b (b)}<option value={String(b)}>{batchName(b)}</option>{/each}
			</select>
		</label>
		<label>
			Section
			<select
				value={groupOf(student)}
				onchange={(e) => {
					const [d, s] = e.currentTarget.value.split(' ');
					onmove({ ...place, dept: d as Dept, section: s });
				}}
			>
				{#each groups as g (g)}<option>{g}</option>{/each}
			</select>
		</label>
	</div>
</header>

<dl class="tiles">
	<StatCard
		label="Topics cleared"
		value={clearedCount(student)}
		of={topics.length}
		icon={GraduationCap}
	/>
	<StatCard label="Average best score" value={pct(averageBest(student))} icon={Target} />
	<StatCard label="Quiz attempts" value={student.attempts.length} icon={ListChecks} />
	<StatCard
		label="Achievements"
		value={earnedCount(student)}
		of={achievements.length}
		icon={Trophy}
	/>
</dl>

<section class="card lively">
	<h3><TrendingUp size={20} aria-hidden="true" /> Strongest and weakest topics</h3>
	<p class="hint">The share of right answers in all attempts.</p>
	{#if enough}
		<div class="sides">
			{#each [['Strongest', strength.slice(0, 3)], ['Weakest', strength
						.slice(-3)
						.reverse()]] as const as [title, list] (title)}
				<div class:weak={title === 'Weakest'}>
					<h4>{title}</h4>
					<ol>
						{#each list as { topic, share, tries } (topic.id)}
							<li>
								<span>{topic.title}</span><strong>{pct(share)}</strong><small>
									{tries}
									{tries === 1 ? 'attempt' : 'attempts'}
								</small>
							</li>
						{/each}
					</ol>
				</div>
			{/each}
		</div>
	{:else}
		<p>
			These show after quizzes with questions on {ENOUGH_TOPICS} different topics. So far: {strength.length}.
		</p>
	{/if}
</section>

<section class="card lively">
	<h3><ListChecks size={20} aria-hidden="true" /> Quizzes by topic</h3>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div class="scroll" role="region" aria-label="Quizzes by topic" tabindex="0">
		<table>
			<thead>
				<tr>
					<th scope="col">Topic</th><th scope="col" class="n">Attempts</th><th
						scope="col"
						class="n"
					>
						Highest
					</th><th scope="col" class="n">Latest</th><th scope="col" class="n">Cleared</th>
				</tr>
			</thead>
			{#each units as unit (unit.id)}
				{@const whole = triesOf(unit.slug)}
				<tbody>
					<tr class="unit">
						<th scope="rowgroup" colspan="5">Unit {unit.number}: {unit.title}</th>
					</tr>
					{#each topicsForUnit(unit.number) as topic (topic.id)}
						{@const tries = triesOf(topic.id)}
						{@const record = student.study.topics[topic.id]}
						<tr class:none={!tries.length}>
							<th scope="row">{topic.title}</th>
							<td class="n">{tries.length || '–'}</td>
							<td class="n">{record ? `${record.score} of ${record.total}` : '–'}</td>
							<td class="n">{tries[0] ? `${tries[0].score} of ${tries[0].total}` : '–'}</td>
							<td class="n">
								{record?.cleared ? date.format(record.cleared) : record ? 'Not yet' : 'Not taken'}
							</td>
						</tr>
					{/each}
					<tr class:none={!whole.length}>
						<th scope="row">Unit quiz</th>
						<td class="n">{whole.length || '–'}</td>
						<td class="n">
							{whole.length
								? `${Math.max(...whole.map((a) => a.score))} of ${whole[0].total}`
								: '–'}
						</td>
						<td class="n">{whole[0] ? `${whole[0].score} of ${whole[0].total}` : '–'}</td>
						<td class="n">
							{student.study.quizzes.includes(unit.slug)
								? 'Yes'
								: whole.length
									? 'Not yet'
									: 'Not taken'}
						</td>
					</tr>
				</tbody>
			{/each}
		</table>
	</div>
</section>

<div class="two">
	<section class="card lively">
		<h3><Trophy size={20} aria-hidden="true" /> Achievements earned</h3>
		{#if earned.length}
			<ul class="medals">
				{#each earned as a (a.id)}
					<li>
						<AchievementMedal achievement={a} earned /><strong>{a.title}</strong><small>
							{date.format(student.study.earned[a.id])}
						</small>
					</li>
				{/each}
			</ul>
		{:else}<p>None yet.</p>{/if}
	</section>
	<section class="card lively">
		<h3><Gamepad2 size={20} aria-hidden="true" /> Games</h3>
		{#if played.length}
			<div class="scroll plain">
				<table>
					<thead>
						<tr>
							<th scope="col">Game</th><th scope="col" class="n">Levels won</th><th
								scope="col"
								class="n"
							>
								Stars
							</th><th scope="col">Badge</th>
						</tr>
					</thead>
					<tbody>
						{#each played as g (g.id)}
							{@const stars = student.stars[g.id] ?? []}
							<tr>
								<th scope="row">{g.title}</th><td class="n">
									{stars.filter(Boolean).length} of {g.levels?.length}
								</td><td class="n">{stars.reduce<number>((a, b) => a + b, 0)}</td><td>
									{stars.at(-1) ? g.badge : 'Not yet'}
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{:else}<p>No games played yet.</p>{/if}
	</section>
</div>

<style>
	.back {
		justify-self: start;
	}
	header {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		justify-content: space-between;
		gap: var(--space-3);
	}
	.place {
		display: flex;
		gap: var(--space-3);
	}
	header p {
		display: flex;
		align-items: center;
		gap: 6px;
		color: var(--ink-muted);
		overflow-wrap: anywhere;
	}
	h2:focus {
		outline: none;
	}
	h4 {
		margin-bottom: var(--space-1);
	}
	.sides {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
		gap: var(--space-4) var(--space-5);
	}
	ol {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	ol li {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		column-gap: var(--space-3);
		padding: var(--space-2) 0;
		line-height: 1.35;
		border-top: var(--border-small);
	}
	.weak li span,
	.weak li strong {
		color: var(--first-ink);
	}
	ol small {
		color: var(--ink-muted);
		font-size: 0.8125rem;
	}
	.hint {
		color: var(--ink-muted);
		font-size: 0.9375rem;
	}
	header .quiet {
		color: var(--incorrect);
	}
	.unit th {
		font-weight: 700 !important;
		padding-top: var(--space-4);
		font-family: var(--font-head);
	}
	.none td,
	.none th {
		color: var(--ink-muted);
	}
	.medals {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(104px, 1fr));
		gap: var(--space-4) var(--space-2);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.medals li {
		display: grid;
		justify-items: center;
		text-align: center;
		line-height: 1.25;
		font-size: var(--text-small);
	}
	.medals :global(svg:first-child) {
		width: 64px;
	}
	.medals small {
		color: var(--ink-muted);
	}
</style>
