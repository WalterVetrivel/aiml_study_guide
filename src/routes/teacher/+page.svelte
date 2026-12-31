<script lang="ts">
	/** What teachers see. The database gives the records to teachers only, whatever this page shows. */
	import {
		ArrowDown,
		ArrowUp,
		CalendarX,
		ChartColumn,
		Copy,
		Gamepad2,
		GraduationCap,
		LifeBuoy,
		ListChecks,
		LogIn,
		Mountain,
		RefreshCw,
		Search,
		Smile,
		Trophy,
		UserRoundX,
		Users
	} from '@lucide/svelte';
	import { untrack } from 'svelte';
	import AchievementMedal from '#lib/components/progress/AchievementMedal.svelte';
	import { marker } from '#lib/components/ui/marker.svelte';
	import { toasts } from '#lib/components/ui/toast.svelte';
	import { achievements } from '#lib/data/achievements';
	import { SITE_NAME, topicPath, topics, units } from '#lib/data/nav';
	import { gamePath, games } from '#lib/games/games';
	import { batchName, sectionsOf, type Dept, type Place } from '#lib/account/college';
	import { session } from '#lib/stores/session.svelte';
	import { roster } from '#lib/teacher/roster.svelte';
	import {
		ago,
		averageBest,
		clearedCount,
		courseBatch,
		earnedCount,
		averageAll,
		groupOf,
		isClear,
		isQuiet,
		isStruggling,
		isTop,
		lastQuiz,
		mean,
		pct,
		stuckOn,
		toRow,
		type Student
	} from '#lib/teacher/students';
	import Bars from '#lib/teacher/Bars.svelte';
	import SectionPicker from '#lib/teacher/SectionPicker.svelte';
	import StatCard from '#lib/teacher/StatCard.svelte';
	import StudentPage from '#lib/teacher/StudentPage.svelte';
	import UnitQuiz from '#lib/teacher/UnitQuiz.svelte';

	type Tab = 'overview' | 'students' | 'quizzes' | 'games';
	const tabs: { value: Tab; label: string }[] = [
		{ value: 'overview', label: 'Overview' },
		{ value: 'students', label: 'Students' },
		{ value: 'quizzes', label: 'Quizzes' },
		{ value: 'games', label: 'Games and achievements' }
	];
	let tab = $state<Tab>('overview');
	/** The dashboard opens at the section of the teacher. Every tab follows this choice. */
	let batch = $state(courseBatch);
	let chosenDept = $state<Dept>();
	let chosenSections = $state<string[]>([]);
	const dept = $derived<Dept>(chosenDept ?? session.user?.teaches?.dept ?? 'CSE');
	const sections = $derived(
		chosenDept ? chosenSections : (session.user?.teaches?.sections ?? sectionsOf[dept])
	);
	let find = $state('');
	let chosen = $state('');
	let shown = $state(25);
	/** The column names stop under the controls */
	let barHeight = $state(0);

	const groups = $derived(sections.map((x) => `${dept} ${x}`));
	const places = $derived(sections.map((section): Place => ({ batch, dept, section })));
	const found = $derived(roster.of(places));
	const list = $derived(found ?? []);
	const isTeacher = $derived(!!session.user?.teacher);
	$effect(() => {
		if (isTeacher) {
			const wanted = places;
			untrack(() => void roster.load(wanted));
		}
	});
	const active = $derived(list.filter((s) => lastQuiz(s) < 7).length);
	const quiet = $derived(list.filter(isQuiet).sort((a, b) => lastQuiz(a) - lastQuiz(b)));
	const top = $derived.by(() => {
		const usual = mean(list.map(clearedCount));
		return list
			.filter((s) => isTop(s, usual))
			.sort((a, b) => clearedCount(b) - clearedCount(a) || averageBest(b)! - averageBest(a)!);
	});
	const struggling = $derived(
		list.filter(isStruggling).sort((a, b) => averageAll(a) - averageAll(b))
	);
	let level = $state<'' | 'top' | 'struggling' | 'quiet'>('');
	const levels = $derived({ '': list, top, struggling, quiet });
	/** Stays when the student moves to a section that is not shown */
	let moved = $state.raw<Student>();
	const student = $derived(moved?.id === chosen ? moved : list.find((s) => s.id === chosen));
	const where = $derived(
		groups.length > 1 && groups.length === sectionsOf[dept].length
			? `all ${dept} sections`
			: groups.join(' and ')
	);
	const count = $derived(
		`${list.length} ${list.length === 1 ? 'student' : 'students'} in ${where}, batch ${batchName(batch)}`
	);

	const quizzes = $derived(
		[...topics.map((t) => ({ id: t.id, label: t.title, path: topicPath(t), unit: t.unit }))].map(
			(q) => {
				const tries = list.flatMap((s) => s.attempts.filter((a) => a.quiz === q.id));
				const records = list.flatMap((s) => (s.study.topics[q.id] ? [s.study.topics[q.id]] : []));
				return {
					...q,
					tries: tries.length,
					took: records.length,
					cleared: records.filter((r) => r.cleared).length,
					first: mean(
						list.flatMap((s) => {
							const a = s.attempts.filter((x) => x.quiz === q.id).at(-1);
							return a ? [a.score / a.total] : [];
						})
					)
				};
			}
		)
	);
	/** The first try shows how hard a topic is, before any practice */
	const hardest = $derived(quizzes.filter((q) => q.took >= 5).sort((a, b) => a.first - b.first));
	const easiest = $derived(hardest.toReversed());
	const unitQuizzes = $derived(
		units.map((u) => {
			const took = list.filter((s) => s.attempts.some((a) => a.quiz === u.slug));
			const best = took.map((s) =>
				Math.max(...s.attempts.filter((a) => a.quiz === u.slug).map((a) => a.score / a.total))
			);
			return {
				label: `Unit ${u.number}: ${u.title}`,
				average: mean(best),
				took: took.length,
				tries: took.reduce((n, s) => n + s.attempts.filter((a) => a.quiz === u.slug).length, 0),
				cleared: took.filter((s) =>
					s.attempts.some((a) => a.quiz === u.slug && isClear(a.score, a.total))
				).length
			};
		})
	);

	const played = $derived(
		games
			.map((g) => {
				const who = list.filter((s) => s.plays[g.id]);
				return {
					label: g.title,
					path: gamePath(g.id),
					value: who.length,
					badges: list.filter((s) => s.stars[g.id]?.at(-1)).length
				};
			})
			.sort((a, b) => b.value - a.value)
	);
	const won = $derived(
		achievements
			.map((a) => ({ a, n: list.filter((s) => s.study.earned[a.id]).length }))
			.sort((x, y) => y.n - x.n)
	);

	type Key = 'name' | 'group' | 'topics' | 'tries' | 'score' | 'medals' | 'last';
	const columns: { key: Key; label: string; num?: boolean; of: (s: Student) => string | number }[] =
		[
			{ key: 'name', label: 'Name', of: (s) => s.name },
			{ key: 'group', label: 'Section', of: groupOf },
			{ key: 'topics', label: 'Topics cleared', num: true, of: clearedCount },
			{ key: 'tries', label: 'Quiz attempts', num: true, of: (s) => s.attempts.length },
			{ key: 'score', label: 'Average best', num: true, of: (s) => averageBest(s) ?? -1 },
			{ key: 'medals', label: 'Achievements', num: true, of: earnedCount },
			{ key: 'last', label: 'Last quiz', num: true, of: lastQuiz }
		];
	let sort = $state<{ key: Key; down: boolean }>({ key: 'name', down: false });
	const table = $derived.by(() => {
		const of = columns.find((c) => c.key === sort.key)!.of;
		const words = find.trim().toLowerCase();
		return levels[level]
			.filter((s) => !words || `${s.name} ${s.email}`.toLowerCase().includes(words))
			.sort((a, b) => {
				const x = of(a),
					y = of(b);
				const d = typeof x === 'string' ? x.localeCompare(y as string) : x - (y as number);
				return (sort.down ? -d : d) || a.name.localeCompare(b.name);
			});
	});

	async function copy() {
		const rows = [
			[
				'Name',
				'Email',
				'Batch',
				'Department',
				'Section',
				'Topics cleared',
				'Quiz attempts',
				'Average best score',
				'Achievements',
				'Days since last quiz'
			],
			...table.map((s) => [
				s.name,
				s.email,
				batchName(s.batch),
				s.dept,
				s.section,
				clearedCount(s),
				s.attempts.length,
				averageBest(s) === undefined ? '' : pct(averageBest(s)),
				earnedCount(s),
				s.attempts.length ? lastQuiz(s) : ''
			])
		];
		try {
			await navigator.clipboard.writeText(rows.map(toRow).join('\n'));
			toasts.show(`${table.length} students copied. Paste them into a spreadsheet.`);
		} catch {
			toasts.show('The browser did not allow copying.');
		}
	}

	/** What was chosen is in place at once, as the skeleton that new pages have, and then fades in */
	let phase = $state<'still' | 'skeleton' | 'enter'>('still');
	let timer: ReturnType<typeof setTimeout> | undefined;
	function turn(change: () => void) {
		change();
		clearTimeout(timer);
		// 0 when animations are off
		const wait =
			parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--dur-skeleton')) ||
			0;
		phase = wait ? 'skeleton' : 'still';
		if (!wait) return;
		timer = setTimeout(() => {
			phase = 'enter';
			timer = setTimeout(() => (phase = 'still'), 700);
		}, wait * 0.8);
	}
	$effect(() => () => clearTimeout(timer));

	async function move(place: Place) {
		if (!student) return;
		const was = student;
		try {
			await roster.move(was, place);
			moved = { ...was, ...place };
			toasts.show(
				`${was.name} is now in ${place.dept} ${place.section}, batch ${batchName(place.batch)}.`
			);
		} catch {
			// The menus go back to what is saved
			moved = { ...was };
			toasts.show('That could not be saved. Try again.');
		}
	}

	const show = (id: string) =>
		turn(() => {
			chosen = id;
			scrollTo(0, 0);
		});
	const open = (to: Tab) => {
		if (to !== tab)
			turn(() => {
				tab = to;
			});
	};
	/** Opens the student list at one of the groups */
	function seeAll(which: typeof level) {
		level = which;
		find = '';
		shown = 25;
		sort =
			which === 'top'
				? { key: 'topics', down: true }
				: which === 'struggling'
					? { key: 'score', down: false }
					: { key: 'last', down: true };
		open('students');
		scrollTo(0, 0);
	}
</script>

<svelte:head>
	<title>Teacher dashboard | {SITE_NAME}</title>
	<meta name="robots" content="noindex" />
</svelte:head>

{#if !session.user?.teacher}
	<div class="page closed">
		<UserRoundX size={40} aria-hidden="true" />
		<h1>This page is for teachers</h1>
		<p>
			{session.user
				? `You are signed in as ${session.user.email}, which is not on the teacher list.`
				: session.enabled
					? 'Sign in with an account on the teacher list to see it.'
					: 'It opens when sign-in is switched on for this site.'}
		</p>
		{#if session.enabled && !session.user}<button
				type="button"
				class="btn primary"
				onclick={() => session.open()}
			>
				<LogIn size={18} aria-hidden="true" /> Sign in
			</button>{/if}
	</div>
{:else}
	<div class="page">
		<h1>Teacher dashboard</h1>
		{#if student}
			<div
				class="panel"
				class:skeleton={phase === 'skeleton'}
				class:enter={phase === 'enter'}
				aria-busy={phase === 'skeleton'}
			>
				<StudentPage {student} onback={() => show('')} onmove={move} />
			</div>
		{:else}
			<div
				class="tabs"
				role="tablist"
				aria-label="Dashboard"
				{@attach marker('[aria-selected="true"]', () => tab)}
			>
				{#each tabs as t, i (t.value)}
					<button
						type="button"
						role="tab"
						id={`tab-${t.value}`}
						aria-selected={tab === t.value}
						aria-controls="panel"
						tabindex={tab === t.value ? 0 : -1}
						onclick={() => open(t.value)}
						onkeydown={(e) => {
							const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
							if (!d) return;
							const to = tabs[(i + d + tabs.length) % tabs.length];
							open(to.value);
							document.getElementById(`tab-${to.value}`)?.focus();
						}}
					>
						{t.label}
					</button>
				{/each}
			</div>

			{#if tab !== 'students'}
				<div class="filters">
					{@render picker()}
					<p role="status">{found ? count : ''}</p>
					{@render refresh()}
				</div>
			{/if}

			<div
				class="panel"
				class:skeleton={phase === 'skeleton'}
				class:enter={phase === 'enter'}
				aria-busy={phase === 'skeleton'}
				role="tabpanel"
				id="panel"
				aria-labelledby={`tab-${tab}`}
				tabindex="-1"
			>
				{#if !found && tab !== 'students'}
					<div class="card state">{@render state()}</div>
				{:else if tab === 'overview'}
					<dl class="tiles">
						<StatCard label="Students signed in" value={list.length} icon={Users} />
						<StatCard label="Took a quiz in the last 7 days" value={active} icon={ListChecks} />
						<StatCard
							label="No quiz for 14 days or more"
							value={quiet.length}
							icon={CalendarX}
							watch
						/>
						<StatCard
							label="Average topics cleared"
							value={mean(list.map(clearedCount)).toFixed(1)}
							of={topics.length}
							icon={GraduationCap}
						/>
					</dl>
					<div class="two">
						{@render people(
							'Top-performing students',
							'An average best score of 85% or more, with at least as many topics cleared as the class average.',
							top,
							'top'
						)}
						{@render people(
							'Struggling students',
							'Took 3 or more topic quizzes, and gets under 55% of answers right or is stuck on 3 or more topics after repeated tries.',
							struggling,
							'struggling'
						)}
					</div>
					<div class="two">
						{#each [['Easiest topics', easiest, Smile], ['Hardest topics', hardest, Mountain]] as const as [title, rows, Icon] (title)}
							<section class="card lively lift" class:weak={rows === hardest}>
								<h2><Icon size={22} aria-hidden="true" /> {title}</h2>
								<p class="hint">The average score on a first attempt.</p>
								{#if rows.length}<Bars
										max={1}
										weak={rows === hardest}
										rows={rows.slice(0, 6).map((q) => ({
											label: q.label,
											path: q.path,
											value: q.first,
											text: pct(q.first)
										}))}
									/>
								{:else}<p>These show once 5 students have taken the same quiz.</p>{/if}
							</section>
						{/each}
					</div>
					<section class="card lively lift weak">
						<h2><CalendarX size={22} aria-hidden="true" /> Students with no recent quiz</h2>
						{#if quiet.length}
							<p class="hint">No quiz for 14 days or more, most recent first.</p>
							<ul class="people">
								{#each quiet.slice(0, 8) as s (s.id)}
									<li>
										<button type="button" class="link" onclick={() => show(s.id)}>
											{s.name}
										</button><span>{groupOf(s)}</span><span>{ago(lastQuiz(s))}</span>
									</li>
								{/each}
							</ul>
							{#if quiet.length > 8}<button
									type="button"
									class="btn"
									onclick={() => seeAll('quiet')}
								>
									See all {quiet.length} in the student list
								</button>{/if}
						{:else}<p>Nobody. Every student here has taken a quiz in the last 14 days.</p>{/if}
					</section>
				{:else if tab === 'students'}
					<section class="card lively framed">
						<div class="bar" bind:clientHeight={barHeight}>
							<label class="find">
								<Search size={18} aria-hidden="true" /><input
									type="search"
									placeholder="Find a student"
									aria-label="Find a student"
									bind:value={find}
								/>
							</label>
							{@render picker()}
							<label>
								Show
								<select bind:value={level} onchange={() => (shown = 25)}>
									<option value="">Everyone ({list.length})</option>
									<option value="top">Top-performing ({top.length})</option>
									<option value="struggling">Struggling ({struggling.length})</option>
									<option value="quiet">No recent quiz ({quiet.length})</option>
								</select>
							</label>
							<button type="button" class="btn" onclick={copy}>
								<Copy size={18} aria-hidden="true" /> Copy for a spreadsheet
							</button>
						</div>
						<div class="counted">
							<p class="hint" role="status">
								{!found ? '' : table.length === list.length ? count : `${table.length} of ${count}`}
							</p>
							{@render refresh()}
						</div>
						{#if table.length}
							<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
							<div
								class="scroll wide"
								style:--under={`${barHeight}px`}
								role="region"
								aria-label="All students"
								tabindex="0"
							>
								<table class="students">
									<thead>
										<tr>
											{#each columns as c (c.key)}
												<th
													scope="col"
													class:n={c.num}
													aria-sort={sort.key === c.key
														? sort.down
															? 'descending'
															: 'ascending'
														: undefined}
												>
													<button
														type="button"
														onclick={() =>
															(sort = {
																key: c.key,
																down: sort.key === c.key ? !sort.down : !!c.num && c.key !== 'last'
															})}
													>
														{c.label}{#if sort.key === c.key}{#if sort.down}<ArrowDown
																	size={14}
																	aria-hidden="true"
																/>{:else}<ArrowUp size={14} aria-hidden="true" />{/if}{/if}
													</button>
												</th>{/each}
										</tr>
									</thead>
									<tbody>
										{#each table.slice(0, shown) as s (s.id)}
											<tr>
												<th scope="row">
													<button type="button" class="link" onclick={() => show(s.id)}>
														{s.name}
													</button>
												</th>
												<td>{groupOf(s)}</td>
												<td class="n">
													<span class="meter" aria-hidden="true">
														<span style:width={`${(clearedCount(s) / topics.length) * 100}%`}
														></span>
													</span><span class="num">{clearedCount(s)}</span>
												</td>
												<td class="n">{s.attempts.length}</td>
												<td class="n">{pct(averageBest(s))}</td>
												<td class="n">{earnedCount(s)}</td>
												<td class="n" class:quiet={isQuiet(s)}>{ago(lastQuiz(s))}</td>
											</tr>
										{/each}
									</tbody>
								</table>
							</div>
							{#if table.length > shown}<button
									type="button"
									class="btn"
									onclick={() => (shown += 50)}
								>
									Show more ({table.length - shown} left)
								</button>{/if}
						{:else if !found}{@render state()}
						{:else if !list.length}<p>
								No student of {where}, batch {batchName(batch)}, has signed in yet.
							</p>
						{:else}<p>
								No student matches. Try another part of the name, show Everyone, or choose more
								sections.
							</p>{/if}
					</section>
				{:else if tab === 'quizzes'}
					<section class="card lively">
						<h2><ChartColumn size={22} aria-hidden="true" /> Unit quizzes compared</h2>
						<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
						<div class="scroll" role="region" aria-label="Unit quizzes" tabindex="0">
							<table>
								<thead>
									<tr>
										<th scope="col">Quiz</th><th scope="col" class="n">Students</th><th
											scope="col"
											class="n"
										>
											Attempts
										</th><th scope="col" class="n">Cleared it</th><th scope="col" class="n">
											Average best score
										</th>
									</tr>
								</thead>
								<tbody>
									{#each unitQuizzes as q (q.label)}<tr>
											<th scope="row">{q.label}</th><td class="n">{q.took}</td><td class="n">
												{q.tries}
											</td><td class="n">{q.cleared}</td><td class="n">
												{q.took ? pct(q.average) : '–'}
											</td>
										</tr>{/each}
								</tbody>
							</table>
						</div>
					</section>
					<UnitQuiz {list} onstudent={show} />
					<section class="card lively">
						<h2><ListChecks size={22} aria-hidden="true" /> Topic quizzes, hardest first</h2>
						<p class="hint">A topic is listed once 5 students have taken its quiz.</p>
						<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
						<div class="scroll" role="region" aria-label="Topic quizzes" tabindex="0">
							<table>
								<thead>
									<tr>
										<th scope="col">Topic</th><th scope="col">Unit</th><th scope="col" class="n">
											Average first score
										</th><th scope="col" class="n">Students</th><th scope="col" class="n">
											Attempts
										</th><th scope="col" class="n">Cleared it</th>
									</tr>
								</thead>
								<tbody>
									{#each hardest as q (q.id)}<tr>
											<th scope="row">{q.label}</th><td>{q.unit}</td><td class="n">
												<span class="meter" aria-hidden="true">
													<span style:width={pct(q.first)}></span>
												</span><span class="num pct">{pct(q.first)}</span>
											</td><td class="n">{q.took}</td><td class="n">{q.tries}</td><td class="n">
												{pct(q.cleared / q.took)}
											</td>
										</tr>{/each}
								</tbody>
							</table>
						</div>
					</section>
				{:else}
					<section class="card lively">
						<h2><Gamepad2 size={22} aria-hidden="true" /> Games, most players first</h2>
						<p class="hint">Each student counts once for a game, however often they play it.</p>
						<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
						<div class="scroll" role="region" aria-label="Games" tabindex="0">
							<table>
								<thead>
									<tr>
										<th scope="col">Game</th><th scope="col" class="n">Players</th><th
											scope="col"
											class="n"
										>
											Won the badge
										</th>
									</tr>
								</thead>
								<tbody>
									{#each played as g (g.label)}<tr>
											<th scope="row">{g.label}</th><td class="n">
												<span class="meter" aria-hidden="true">
													<span style:width={`${(g.value / Math.max(1, played[0].value)) * 100}%`}
													></span>
												</span><span class="num">{g.value}</span>
											</td><td class="n">{g.badges}</td>
										</tr>{/each}
								</tbody>
							</table>
						</div>
					</section>
					<section class="card lively">
						<h2><Trophy size={22} aria-hidden="true" /> Achievements, most earned first</h2>
						<ul class="medals">
							{#each won as { a, n } (a.id)}<li>
									<AchievementMedal achievement={a} earned={n > 0} /><span>
										<strong>{a.title}</strong><small>{a.how}</small>
									</span><b>{n}</b>
								</li>{/each}
						</ul>
					</section>
				{/if}
			</div>
		{/if}
	</div>
{/if}

{#snippet refresh()}
	{#if found && roster.failed}
		<p role="alert">The newest records could not be loaded. Try again.</p>
	{/if}
	<button
		type="button"
		class="btn"
		disabled={roster.loading}
		onclick={() => roster.load(places, true)}
	>
		<RefreshCw size={18} aria-hidden="true" />
		{roster.loading ? 'Loading…' : 'Refresh'}
	</button>
{/snippet}

{#snippet state()}
	{#if roster.failed}
		<p role="alert">The records could not be loaded. Check your connection, then press Refresh.</p>
	{:else}<p role="status">Loading the records…</p>{/if}
{/snippet}

{#snippet picker()}
	<SectionPicker
		{batch}
		onbatch={(b: number) => {
			batch = b;
			shown = 25;
		}}
		{dept}
		{sections}
		onchange={(d: Dept, s: string[]) => {
			chosenDept = d;
			chosenSections = s;
			shown = 25;
		}}
	/>
{/snippet}

{#snippet people(title: string, rule: string, who: Student[], which: 'top' | 'struggling')}
	<section class="card lively lift bold {which}">
		<h2>
			{#if which === 'top'}<Trophy size={24} aria-hidden="true" />{:else}<LifeBuoy
					size={24}
					aria-hidden="true"
				/>{/if}
			{title}
		</h2>
		<p class="hint">{rule}</p>
		{#if who.length}
			<ul class="people">
				{#each who.slice(0, 6) as s (s.id)}
					{@const stuck = stuckOn(s)}
					<li>
						<button type="button" class="link" onclick={() => show(s.id)}>{s.name}</button>
						<span>{groupOf(s)}</span>
						<span class="facts">
							{#if which === 'top'}{clearedCount(s)} topics, {pct(averageBest(s))}{:else}{pct(
									averageAll(s)
								)} right{#if stuck.length}, stuck on {stuck.length}{/if}{/if}
						</span>
					</li>
				{/each}
			</ul>
			{#if who.length > 6}<button type="button" class="btn" onclick={() => seeAll(which)}>
					See all {who.length}
				</button>{/if}
		{:else}<p>Nobody at the moment.</p>{/if}
	</section>
{/snippet}

<style>
	.page,
	.panel {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-5);
	}
	/* The same space between all cards, small and large, across and down */
	.panel {
		gap: var(--space-3);
	}
	.page {
		padding: var(--space-4) 0 var(--space-6);
	}
	.panel:focus {
		outline: none;
	}
	.state {
		padding: var(--space-5);
	}
	.closed {
		justify-items: start;
		gap: var(--space-3);
	}
	.tabs {
		position: relative;
		display: flex;
		gap: var(--space-1);
		overflow-x: auto;
		border-bottom: var(--border);
		scrollbar-width: none;
	}
	.tabs button {
		position: relative;
		flex: none;
		min-height: 48px;
		padding: 0 var(--space-4);
		border: 0;
		border-bottom: 3px solid transparent;
		border-radius: var(--radius) var(--radius) 0 0;
		background: none;
		color: var(--ink-muted);
		font: inherit;
		font-weight: 500;
		cursor: pointer;
		transition:
			color var(--dur-hover) var(--ease),
			background-color var(--dur-hover) var(--ease);
	}
	.tabs button:hover {
		color: var(--ink);
		background: var(--second-tint);
	}
	.tabs button[aria-selected='true'] {
		color: var(--ink);
	}
	/* Until the sliding line is in place, the tab has its own */
	.tabs:not(:global([data-marker])) button[aria-selected='true'] {
		border-color: var(--second-ink);
	}
	.tabs > :global(.marker) {
		z-index: 1;
		border-bottom: 3px solid var(--second-ink);
		pointer-events: none;
	}
	.tabs button:focus-visible {
		outline-offset: -3px;
	}
	.filters {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		gap: var(--space-3) var(--space-4);
	}
	.filters p {
		margin-left: auto;
		min-height: 44px;
		display: grid;
		align-items: center;
		color: var(--ink-muted);
	}
	.page :global(label:has(> select)) {
		display: grid;
		gap: 6px;
		font-weight: 600;
	}
	.page :global(select),
	input {
		min-height: 44px;
		padding: 0 var(--space-3);
		border: 1px solid var(--edge);
		border-radius: var(--radius);
		background: var(--surface);
		color: var(--ink);
		font: inherit;
		font-weight: 400;
	}
	.page :global(select) {
		min-width: 104px;
	}
	.page :global(section.card) {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		justify-items: stretch;
		gap: var(--space-3);
		padding: var(--space-5);
	}
	section > .btn {
		justify-self: start;
	}
	.page :global(.two) {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--space-3);
	}
	.counted {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-2) var(--space-4);
	}
	.hint {
		color: var(--ink-muted);
		font-size: 0.9375rem;
	}
	.people li > :last-child {
		text-align: right;
	}
	h2 {
		font-size: 1.25rem;
	}
	.page :global(.tiles) {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
		gap: var(--space-3);
		margin: 0;
	}
	.page :global(.tiles > div) {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: var(--space-1);
		padding: var(--space-4);
		border-radius: var(--radius);
		background-color: var(--surface);
	}
	.page :global(dt) {
		color: var(--ink-muted);
		font-size: 0.9375rem;
		line-height: 1.3;
	}
	.page :global(dd) {
		margin: 0;
		font-family: var(--font-head);
		font-size: 2rem;
		font-weight: 700;
		line-height: 1.2;
	}
	.page :global(dd small) {
		color: var(--ink-muted);
		font-size: 1rem;
		font-weight: 500;
	}
	/* Room for the hover colour on both sides, with the text still in line with the heading */
	.page :global(.scroll) {
		margin-inline: calc(-1 * var(--space-3));
		overflow-x: auto;
	}
	.page :global(:is(th, td):first-child) {
		padding-left: var(--space-3);
	}
	.page :global(:is(th, td):last-child) {
		padding-right: var(--space-3);
	}
	.page :global(table) {
		font-size: 0.9375rem;
	}
	.page :global(:is(th, td)) {
		padding: 9px var(--space-4) 9px 0;
		text-align: left;
		font-weight: 400;
		vertical-align: middle;
	}
	.page :global(thead th) {
		color: var(--ink-muted);
		font-size: var(--text-small);
		font-weight: 600;
		vertical-align: bottom;
		white-space: nowrap;
	}
	.page :global(tbody tr) {
		border-top: var(--border-small);
		background: var(--surface);
		transition: background-color var(--dur-hover) var(--ease);
	}
	.page :global(.n) {
		text-align: right;
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}
	.page :global(tbody tr:hover) {
		background: color-mix(in srgb, var(--second-tint) 45%, var(--surface));
	}
	thead button {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		min-height: 32px;
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		cursor: pointer;
	}
	thead button:hover {
		color: var(--ink);
		text-decoration: underline;
	}
	.link {
		min-height: 28px;
		padding: 0;
		border: 0;
		background: none;
		color: var(--second-ink);
		font: inherit;
		font-weight: 600;
		text-align: left;
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 3px;
		white-space: nowrap;
		cursor: pointer;
	}
	/* The bar that stays at the top would cover the border of the card, so this one lies over it */
	.framed {
		position: relative;
		outline: none;
	}
	.framed::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 9;
		border: var(--hover-width) solid var(--hover-line);
		border-radius: var(--radius);
		opacity: 0;
		pointer-events: none;
		transition: opacity var(--dur-step) ease-in-out;
	}
	@media (hover: hover) {
		.framed:hover::after {
			opacity: 1;
		}
	}
	.weak .link {
		color: var(--first-ink);
	}
	.weak .link:hover {
		color: var(--second-ink);
	}
	td.quiet {
		color: var(--incorrect);
		font-weight: 600;
	}
	/* The same width for one and two digits, so that the bars line up */
	.num {
		display: inline-block;
		min-width: 2ch;
	}
	.num.pct {
		min-width: 4ch;
	}
	.meter {
		display: inline-block;
		width: 72px;
		height: 8px;
		margin-right: 10px;
		border-radius: 4px;
		background: color-mix(in srgb, var(--series-1) 20%, transparent);
		overflow: hidden;
		vertical-align: middle;
	}
	.meter span {
		display: block;
		height: 100%;
		border-radius: 4px;
		background: var(--series-1);
	}
	/* The controls stay in view while the list scrolls. The negative margins cover the padding of the card. */
	.bar {
		position: sticky;
		top: var(--topbar-height);
		z-index: 3;
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		gap: var(--space-3);
		margin: calc(-1 * var(--space-5)) calc(-1 * var(--space-5)) 0;
		padding: var(--space-4) var(--space-5) var(--space-3);
		border-radius: var(--radius);
		background: var(--surface);
	}
	.find {
		position: relative;
		flex: 1 1 180px;
	}
	.find input {
		width: 100%;
		padding-left: 40px;
	}
	.find :global(svg) {
		position: absolute;
		left: 12px;
		top: 13px;
		color: var(--ink-muted);
	}
	/* The two strong colours of the theme */
	.page :global(.bold) {
		color: var(--on-strong);
	}
	.page :global(.bold.top) {
		background: var(--second-strong);
	}
	.page :global(.bold.struggling) {
		background: var(--first-strong);
	}
	.page :global(.bold) {
		--hover-line: color-mix(in srgb, var(--on-strong) 65%, transparent);
		--icon: var(--on-strong);
	}
	.bold .hint,
	.bold .link {
		color: inherit;
	}
	.bold .people li {
		border-color: color-mix(in srgb, var(--on-strong) 35%, transparent);
	}
	.bold :focus-visible {
		outline-color: var(--on-strong);
	}
	.people {
		display: grid;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.people li {
		display: grid;
		grid-template-columns: minmax(0, 1.2fr) 4.5em minmax(0, 1.4fr);
		gap: var(--space-3);
		align-items: center;
		min-height: 40px;
		border-top: var(--border-small);
	}
	.medals {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(290px, 100%), 1fr));
		gap: var(--space-2) var(--space-6);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.medals li {
		display: grid;
		grid-template-columns: 48px minmax(0, 1fr) auto;
		gap: var(--space-3);
		align-items: center;
		line-height: 1.3;
	}
	.medals small {
		display: block;
		color: var(--ink-muted);
		font-size: 0.8125rem;
	}
	.medals b {
		font-family: var(--font-head);
		font-size: 1.25rem;
	}
	/* Where the whole table fits, its column names stay in view too */
	@media (min-width: 1240px) {
		.page .wide {
			overflow: visible;
		}
		.page .wide thead th {
			position: sticky;
			top: calc(var(--topbar-height) + var(--under));
			z-index: 2;
			background: var(--surface);
			box-shadow: 0 1px 0 var(--line);
		}
	}
	@media (max-width: 1099px) {
		.page :global(.two) {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	@media (max-width: 599px) {
		/* On a phone the controls would cover half of the list */
		.bar {
			position: static;
			margin: 0;
			padding: 0;
		}
		.find {
			flex-basis: 100%;
		}
		.page :global(section.card) {
			padding: var(--space-4);
		}
		.page :global(.tiles) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.filters p {
			margin: 0;
			width: 100%;
			min-height: 0;
		}
		.page :global(.scroll th[scope='row']) {
			position: sticky;
			left: 0;
			background: inherit;
			max-width: 40vw;
		}
		.link {
			white-space: normal;
		}
	}
</style>
