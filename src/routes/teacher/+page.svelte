<script lang="ts">
	/** PROTOTYPE ONLY, with made-up students. What teachers see. */
	import { ArrowDown, ArrowUp, Copy, LogIn, Search, UserRoundX } from '@lucide/svelte';
	import OptionGroup from '#lib/components/ui/OptionGroup.svelte';
	import AchievementMedal from '#lib/components/progress/AchievementMedal.svelte';
	import { toasts } from '#lib/components/ui/toast.svelte';
	import { achievements } from '#lib/data/achievements';
	import { SITE_NAME, topicPath, topics, units } from '#lib/data/nav';
	import { sitePages } from '#lib/data/sitePages';
	import { gamePath, games } from '#lib/games/games';
	import { session, type Dept } from '#lib/stores/session.svelte';
	import { ago, averageBest, clearedCount, earnedCount, fromProgress, groupOf, guests, isClear, isQuiet, lastSeen, madeUp, mean, pct, strengths, teacherSections, weekly, type Student } from '#lib/teacher/data';
	import Bars from '#lib/teacher/Bars.svelte';
	import StudentPage from '#lib/teacher/StudentPage.svelte';
	import WeekChart from '#lib/teacher/WeekChart.svelte';

	type Tab = 'overview' | 'students' | 'quizzes' | 'pages' | 'guests';
	const tabs: { value: Tab; label: string }[] = [
		{ value: 'overview', label: 'Overview' },
		{ value: 'students', label: 'Students' },
		{ value: 'quizzes', label: 'Quizzes' },
		{ value: 'pages', label: 'Pages and games' },
		{ value: 'guests', label: 'Not signed in' }
	];
	let tab = $state<Tab>('overview');
	let scope = $state<'mine' | 'all'>('mine');
	let dept = $state('');
	let section = $state('');
	let find = $state('');
	let chosen = $state('');
	let shown = $state(25);
	let size = $state<Record<string, number>>({ ...strengths });
	/** Students that the teacher moved to another section */
	let moved = $state<Record<string, string>>({});

	const everyone = $derived.by((): Student[] => {
		if (!session.user?.teacher) return [];
		const live = session.live.map(({ user, saved }) => fromProgress(user, saved));
		return [...live, ...madeUp()].map((s) => {
			const to = moved[s.id]?.split(' ');
			return to ? { ...s, dept: to[0], section: to[1] } : s;
		});
	});
	const groups = $derived((scope === 'mine' ? teacherSections : Object.keys(strengths)).filter((g) => (!dept || g.startsWith(`${dept} `)) && (!section || g.endsWith(` ${section}`))));
	const depts = $derived([...new Set((scope === 'mine' ? teacherSections : Object.keys(strengths)).map((g) => g.split(' ')[0]))]);
	const sections = $derived([...new Set((scope === 'mine' ? teacherSections : Object.keys(strengths)).filter((g) => !dept || g.startsWith(`${dept} `)).map((g) => g.split(' ')[1]))].sort());
	const list = $derived(everyone.filter((s) => groups.includes(groupOf(s))));
	const strength = $derived(groups.reduce((n, g) => n + (size[g] || 0), 0));
	const active = $derived(list.filter((s) => lastSeen(s) < 7).length);
	const quiet = $derived(list.filter(isQuiet).sort((a, b) => lastSeen(a) - lastSeen(b)));
	const student = $derived(everyone.find((s) => s.id === chosen));
	const where = $derived(groups.length === 1 ? groups[0] : scope === 'mine' && !dept && !section ? 'your sections' : !dept && !section ? 'all sections' : groups.join(', '));

	const quizzes = $derived([
		...topics.map((t) => ({ id: t.id, label: t.title, path: topicPath(t), unit: t.unit })),
	].map((q) => {
		const tries = list.flatMap((s) => s.attempts.filter((a) => a.quiz === q.id));
		const records = list.flatMap((s) => (s.study.topics[q.id] ? [s.study.topics[q.id]] : []));
		return { ...q, tries: tries.length, took: records.length, cleared: records.filter((r) => r.cleared).length, first: mean(list.flatMap((s) => { const a = s.attempts.filter((x) => x.quiz === q.id).at(-1); return a ? [a.score / a.total] : []; })) };
	}));
	/** The first try shows how hard a topic is, before any practice */
	const hardest = $derived(quizzes.filter((q) => q.took >= 5).sort((a, b) => a.first - b.first));
	const unitQuizzes = $derived(units.map((u) => {
		const took = list.filter((s) => s.attempts.some((a) => a.quiz === u.slug));
		return { label: `Unit ${u.number}`, took: took.length, tries: took.reduce((n, s) => n + s.attempts.filter((a) => a.quiz === u.slug).length, 0), cleared: took.filter((s) => s.attempts.some((a) => a.quiz === u.slug && isClear(a.score, a.total))).length };
	}));

	const opened = $derived.by(() => {
		const count = new Map(sitePages.map((p) => [p.path, 0]));
		for (const s of list) for (const p of s.study.visited) count.set(p, (count.get(p) ?? 0) + 1);
		return sitePages.map((p) => ({ label: p.label, path: p.path, value: count.get(p.path) ?? 0 })).sort((a, b) => b.value - a.value);
	});
	const played = $derived(games.map((g) => {
		const who = list.filter((s) => s.plays[g.id]);
		return { label: g.title, path: gamePath(g.id), value: who.length, plays: who.reduce((n, s) => n + s.plays[g.id]!, 0), badges: list.filter((s) => s.stars[g.id]?.at(-1)).length };
	}).sort((a, b) => b.value - a.value));
	const won = $derived(achievements.map((a) => ({ a, n: list.filter((s) => s.study.earned[a.id]).length })).sort((x, y) => y.n - x.n));

	type Key = 'name' | 'group' | 'pages' | 'topics' | 'tries' | 'score' | 'medals' | 'last';
	const columns: { key: Key; label: string; num?: boolean; of: (s: Student) => string | number }[] = [
		{ key: 'name', label: 'Name', of: (s) => s.name },
		{ key: 'group', label: 'Section', of: groupOf },
		{ key: 'topics', label: 'Topics cleared', num: true, of: clearedCount },
		{ key: 'tries', label: 'Quiz attempts', num: true, of: (s) => s.attempts.length },
		{ key: 'score', label: 'Average best', num: true, of: (s) => averageBest(s) ?? -1 },
		{ key: 'pages', label: 'Pages opened', num: true, of: (s) => s.study.visited.length },
		{ key: 'medals', label: 'Achievements', num: true, of: earnedCount },
		{ key: 'last', label: 'Last visit', num: true, of: lastSeen }
	];
	let sort = $state<{ key: Key; down: boolean }>({ key: 'name', down: false });
	const table = $derived.by(() => {
		const of = columns.find((c) => c.key === sort.key)!.of;
		const words = find.trim().toLowerCase();
		return list.filter((s) => !words || `${s.name} ${s.email}`.toLowerCase().includes(words)).sort((a, b) => {
			const x = of(a), y = of(b);
			const d = typeof x === 'string' ? x.localeCompare(y as string) : x - (y as number);
			return (sort.down ? -d : d) || a.name.localeCompare(b.name);
		});
	});

	async function copy() {
		const rows = [['Name', 'Email', 'Department', 'Section', 'Topics cleared', 'Quiz attempts', 'Average best score', 'Pages opened', 'Achievements', 'Days since last visit'], ...table.map((s) => [s.name, s.email, s.dept, s.section, clearedCount(s), s.attempts.length, averageBest(s) === undefined ? '' : pct(averageBest(s)), s.study.visited.length, earnedCount(s), lastSeen(s)])];
		try {
			await navigator.clipboard.writeText(rows.map((r) => r.join('\t')).join('\n'));
			toasts.show(`${table.length} students copied. Paste them into a spreadsheet.`);
		} catch { toasts.show('The browser did not allow copying.'); }
	}
	function show(id: string) { chosen = id; scrollTo(0, 0); }
	function open(to: Tab) { tab = to; chosen = ''; }
	const pageName = (path: string) => sitePages.find((p) => p.path === path)?.label ?? path;
</script>

<svelte:head><title>Teacher dashboard | {SITE_NAME}</title></svelte:head>

{#if !session.user?.teacher}
	<div class="page closed">
		<UserRoundX size={40} aria-hidden="true" />
		<h1>This page is for teachers</h1>
		<p>{session.user ? `You are signed in as ${session.user.email}, which is not on the teacher list.` : 'Sign in with an account on the teacher list to see it.'}</p>
		{#if !session.user}<button type="button" class="btn primary" onclick={() => session.open()}><LogIn size={18} aria-hidden="true" /> Sign in</button>{/if}
	</div>
{:else}
	<div class="page">
		<h1>Teacher dashboard</h1>
		{#if student}
			<StudentPage {student} onback={() => show('')} onmove={(d: Dept, s: string) => {
				if (session.live.some((l) => l.user.name === student.id)) session.move(student.email, d, s);
				else moved = { ...moved, [student.id]: `${d} ${s}` };
				toasts.show(`${student.name} is now in ${d} ${s}.`);
			}} />
		{:else}
			<div class="tabs" role="tablist" aria-label="Dashboard">
				{#each tabs as t, i (t.value)}
					<button type="button" role="tab" id={`tab-${t.value}`} aria-selected={tab === t.value} aria-controls="panel" tabindex={tab === t.value ? 0 : -1}
						onclick={() => open(t.value)}
						onkeydown={(e) => {
							const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
							if (!d) return;
							const to = tabs[(i + d + tabs.length) % tabs.length];
							open(to.value); document.getElementById(`tab-${to.value}`)?.focus();
						}}>{t.label}</button>
				{/each}
			</div>

			{#if tab !== 'guests'}
				<div class="filters">
					<OptionGroup legend="Show" options={[{ value: 'mine', label: 'My sections' }, { value: 'all', label: 'All sections' }]} value={scope} onchange={(v: 'mine' | 'all') => { scope = v; dept = section = ''; shown = 25; }} />
					<label>Department
						<select bind:value={dept} onchange={() => (section = '')}><option value="">All</option>{#each depts as d (d)}<option>{d}</option>{/each}</select>
					</label>
					<label>Section
						<select bind:value={section}><option value="">All</option>{#each sections as s (s)}<option>{s}</option>{/each}</select>
					</label>
					<p role="status">{list.length} students in {where}</p>
				</div>
			{/if}

			<div class="panel" role="tabpanel" id="panel" aria-labelledby={`tab-${tab}`} tabindex="-1">
			{#if tab === 'overview'}
				<dl class="tiles">
					<div><dt>Signed in</dt><dd>{list.length} <small>of {strength}</small></dd></div>
					<div><dt>Active in the last 7 days</dt><dd>{active}</dd></div>
					<div><dt>Quiet for 14 days or more</dt><dd>{quiet.length}</dd></div>
					<div><dt>Average topics cleared</dt><dd>{mean(list.map(clearedCount)).toFixed(1)} <small>of {topics.length}</small></dd></div>
				</dl>
				<div class="two">
					<section class="card">
						<h2>Active students each week</h2>
						<WeekChart values={weekly(list)} label={`Active students each week in ${where}`} unit="students" />
					</section>
					<section class="card">
						<h2>Hardest topics</h2>
						<p class="hint">The average score on a first attempt.</p>
						<Bars max={1} rows={hardest.slice(0, 6).map((q) => ({ label: q.label, path: q.path, value: q.first, text: pct(q.first) }))} />
					</section>
				</div>
				<section class="card">
					<h2>Sections</h2>
					<p class="hint">Type the size of each class, to see how many students have not signed in. They may still be reading without an account.</p>
					<div class="scroll">
						<table>
							<thead><tr><th scope="col">Section</th><th scope="col" class="n">Class size</th><th scope="col" class="n">Signed in</th><th scope="col" class="n">Not signed in</th><th scope="col" class="n">Active in 7 days</th><th scope="col" class="n">Average topics cleared</th></tr></thead>
							<tbody>
								{#each groups as g (g)}
									{@const s = list.filter((x) => groupOf(x) === g)}
									<tr><th scope="row">{g}</th>
										<td class="n"><input type="number" min="0" max="200" aria-label={`Class size of ${g}`} bind:value={size[g]} /></td>
										<td class="n">{s.length}</td><td class="n">{Math.max(0, (size[g] || 0) - s.length)}</td><td class="n">{s.filter((x) => lastSeen(x) < 7).length}</td><td class="n">{mean(s.map(clearedCount)).toFixed(1)}</td></tr>
								{/each}
							</tbody>
						</table>
					</div>
				</section>
				<section class="card">
					<h2>Students who have gone quiet</h2>
					{#if quiet.length}
						<p class="hint">No visit for 14 days or more, most recent first.</p>
						<ul class="people">
							{#each quiet.slice(0, 8) as s (s.id)}
								<li><button type="button" class="link" onclick={() => show(s.id)}>{s.name}</button><span>{groupOf(s)}</span><span>{ago(lastSeen(s))}</span></li>
							{/each}
						</ul>
						{#if quiet.length > 8}<button type="button" class="btn" onclick={() => { sort = { key: 'last', down: true }; open('students'); }}>See all {quiet.length} in the student list</button>{/if}
					{:else}<p>Nobody. Every student here has visited in the last 14 days.</p>{/if}
				</section>
			{:else if tab === 'students'}
				<section class="card">
					<div class="bar">
						<label class="find"><Search size={18} aria-hidden="true" /><input type="search" placeholder="Find a student" aria-label="Find a student" bind:value={find} /></label>
						<button type="button" class="btn" onclick={copy}><Copy size={18} aria-hidden="true" /> Copy for a spreadsheet</button>
					</div>
					{#if table.length}
						<div class="scroll">
							<table class="students">
								<thead><tr>{#each columns as c (c.key)}
									<th scope="col" class:n={c.num} aria-sort={sort.key === c.key ? (sort.down ? 'descending' : 'ascending') : undefined}>
										<button type="button" onclick={() => (sort = { key: c.key, down: sort.key === c.key ? !sort.down : !!c.num && c.key !== 'last' })}>{c.label}{#if sort.key === c.key}{#if sort.down}<ArrowDown size={14} aria-hidden="true" />{:else}<ArrowUp size={14} aria-hidden="true" />{/if}{/if}</button>
									</th>{/each}</tr></thead>
								<tbody>
									{#each table.slice(0, shown) as s (s.id)}
										<tr>
											<th scope="row"><button type="button" class="link" onclick={() => show(s.id)}>{s.name}</button></th>
											<td>{groupOf(s)}</td>
											<td class="n"><span class="meter" aria-hidden="true"><span style:width={`${(clearedCount(s) / topics.length) * 100}%`}></span></span>{clearedCount(s)}</td>
											<td class="n">{s.attempts.length}</td>
											<td class="n">{pct(averageBest(s))}</td>
											<td class="n">{s.study.visited.length}</td>
											<td class="n">{earnedCount(s)}</td>
											<td class="n" class:quiet={isQuiet(s)}>{ago(lastSeen(s))}</td>
										</tr>
									{/each}
								</tbody>
							</table>
						</div>
						{#if table.length > shown}<button type="button" class="btn" onclick={() => (shown += 50)}>Show more ({table.length - shown} left)</button>{/if}
					{:else}<p>No student matches “{find}”. Try another part of the name, or choose All sections.</p>{/if}
				</section>
			{:else if tab === 'quizzes'}
				<section class="card">
					<h2>Unit quizzes</h2>
					<div class="scroll"><table>
						<thead><tr><th scope="col">Quiz</th><th scope="col" class="n">Students</th><th scope="col" class="n">Attempts</th><th scope="col" class="n">Cleared it</th></tr></thead>
						<tbody>{#each unitQuizzes as q (q.label)}<tr><th scope="row">{q.label}</th><td class="n">{q.took}</td><td class="n">{q.tries}</td><td class="n">{q.cleared}</td></tr>{/each}</tbody>
					</table></div>
				</section>
				<section class="card">
					<h2>Topic quizzes, hardest first</h2>
					<p class="hint">A topic is listed once 5 students have taken its quiz.</p>
					<div class="scroll"><table>
						<thead><tr><th scope="col">Topic</th><th scope="col">Unit</th><th scope="col" class="n">Average first score</th><th scope="col" class="n">Students</th><th scope="col" class="n">Attempts</th><th scope="col" class="n">Cleared it</th></tr></thead>
						<tbody>{#each hardest as q (q.id)}<tr><th scope="row">{q.label}</th><td>{q.unit}</td><td class="n"><span class="meter" aria-hidden="true"><span style:width={pct(q.first)}></span></span>{pct(q.first)}</td><td class="n">{q.took}</td><td class="n">{q.tries}</td><td class="n">{pct(q.cleared / q.took)}</td></tr>{/each}</tbody>
					</table></div>
				</section>
			{:else if tab === 'pages'}
				<div class="two">
					<section class="card"><h2>Most opened pages</h2><p class="hint">How many students opened each page.</p><Bars max={list.length} rows={opened.slice(0, 8)} /></section>
					<section class="card"><h2>Least opened pages</h2><p class="hint">Of the {sitePages.length} pages in the guide.</p><Bars max={list.length} rows={opened.slice(-8).reverse()} /></section>
				</div>
				<section class="card">
					<h2>Games, most played first</h2>
					<div class="scroll"><table>
						<thead><tr><th scope="col">Game</th><th scope="col" class="n">Players</th><th scope="col" class="n">Times played</th><th scope="col" class="n">Won the badge</th></tr></thead>
						<tbody>{#each played as g (g.label)}<tr><th scope="row">{g.label}</th><td class="n"><span class="meter" aria-hidden="true"><span style:width={`${(g.value / Math.max(1, played[0].value)) * 100}%`}></span></span>{g.value}</td><td class="n">{g.plays}</td><td class="n">{g.badges}</td></tr>{/each}</tbody>
					</table></div>
				</section>
				<section class="card">
					<h2>Achievements, most earned first</h2>
					<ul class="medals">{#each won as { a, n } (a.id)}<li><AchievementMedal achievement={a} earned={n > 0} /><span><strong>{a.title}</strong><small>{a.how}</small></span><b>{n}</b></li>{/each}</ul>
				</section>
			{:else}
				<p class="lead">These visits come from people who did not sign in. They are counted without names, so the department and section filters do not apply, and one person on two devices counts twice.</p>
				<div class="two">
					<section class="card"><h2>Visits each week</h2><WeekChart values={guests.weeks} label="Visits each week without signing in" unit="visits" /></section>
					<section class="card"><h2>Most opened pages</h2><p class="hint">Visits in the last 12 weeks.</p><Bars max={guests.pages[0][1]} rows={guests.pages.map(([path, value]) => ({ label: pageName(path), path, value }))} /></section>
				</div>
			{/if}
			</div>
		{/if}
	</div>
{/if}

<style>
	.page, .panel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-5); }
	.page { padding: var(--space-4) 0 var(--space-6); }
	.panel:focus { outline: none; }
	.closed { justify-items: start; gap: var(--space-3); }
	.tabs { display: flex; gap: var(--space-1); overflow-x: auto; border-bottom: var(--border); scrollbar-width: none; }
	.tabs button { flex: none; min-height: 48px; padding: 0 var(--space-4); border: 0; border-bottom: 3px solid transparent; background: none; color: var(--ink-muted); font: inherit; font-weight: 500; cursor: pointer; }
	.tabs button:hover { color: var(--ink); background: var(--second-tint); }
	.tabs button[aria-selected='true'] { border-color: var(--second-ink); color: var(--ink); font-weight: 700; }
	.tabs button:focus-visible { outline-offset: -3px; }
	.filters { display: flex; flex-wrap: wrap; align-items: end; gap: var(--space-3) var(--space-4); }
	.filters p { margin-left: auto; min-height: 44px; display: grid; align-items: center; color: var(--ink-muted); }
	.page :global(label:has(> select)) { display: grid; gap: 6px; font-weight: 600; }
	.page :global(select), input { min-height: 44px; padding: 0 var(--space-3); border: 1px solid var(--edge); border-radius: var(--radius); background: var(--surface); color: var(--ink); font: inherit; font-weight: 400; }
	.page :global(select) { min-width: 104px; }
	.page :global(section.card) { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; justify-items: stretch; gap: var(--space-3); padding: var(--space-5); }
	section > .btn { justify-self: start; }
	.page :global(.two) { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-5); }
	.hint { color: var(--ink-muted); font-size: 0.9375rem; }
	.lead { max-width: var(--measure); }
	h2 { font-size: 1.25rem; }
	.page :global(.tiles) { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: var(--space-3); margin: 0; }
	.page :global(.tiles > div) { display: flex; flex-direction: column; justify-content: space-between; gap: var(--space-1); padding: var(--space-4); border-radius: var(--radius); background: var(--surface); }
	.page :global(dt) { color: var(--ink-muted); font-size: 0.9375rem; line-height: 1.3; }
	.page :global(dd) { margin: 0; font-family: var(--font-head); font-size: 2rem; font-weight: 700; line-height: 1.2; }
	.page :global(dd small) { color: var(--ink-muted); font-size: 1rem; font-weight: 500; }
	.page :global(.scroll) { overflow-x: auto; }
	.page :global(table) { font-size: 0.9375rem; }
	.page :global(:is(th, td)) { padding: 9px var(--space-4) 9px 0; text-align: left; font-weight: 400; vertical-align: middle; }
	.page :global(thead th) { color: var(--ink-muted); font-size: var(--text-small); font-weight: 600; vertical-align: bottom; white-space: nowrap; }
	.page :global(tbody tr) { border-top: var(--border-small); }
	.page :global(.n) { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
	.page :global(tbody tr:hover) { background: color-mix(in srgb, var(--second-tint) 45%, transparent); }
	td input { width: 5.5em; min-height: 38px; text-align: right; }
	thead button { display: inline-flex; align-items: center; gap: 4px; min-height: 32px; padding: 0; border: 0; background: none; color: inherit; font: inherit; cursor: pointer; }
	thead button:hover { color: var(--ink); text-decoration: underline; }
	.link { min-height: 28px; padding: 0; border: 0; background: none; color: var(--second-ink); font: inherit; font-weight: 600; text-align: left; text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 3px; white-space: nowrap; cursor: pointer; }
	td.quiet { color: var(--incorrect); font-weight: 600; }
	.meter { display: inline-block; width: 72px; height: 8px; margin-right: 10px; border-radius: 4px; background: color-mix(in srgb, var(--series-1) 20%, transparent); overflow: hidden; vertical-align: middle; }
	.meter span { display: block; height: 100%; border-radius: 4px; background: var(--series-1); }
	.bar { display: flex; flex-wrap: wrap; gap: var(--space-3); justify-content: space-between; }
	.find { position: relative; flex: 0 1 340px; }
	.find input { width: 100%; padding-left: 40px; }
	.find :global(svg) { position: absolute; left: 12px; top: 13px; color: var(--ink-muted); }
	.people { display: grid; margin: 0; padding: 0; list-style: none; }
	.people li { display: grid; grid-template-columns: minmax(0, 1.4fr) 1fr auto; gap: var(--space-3); align-items: center; min-height: 40px; border-top: var(--border-small); }
	.medals { display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: var(--space-2) var(--space-6); margin: 0; padding: 0; list-style: none; }
	.medals li { display: grid; grid-template-columns: 48px minmax(0, 1fr) auto; gap: var(--space-3); align-items: center; line-height: 1.3; }
	.medals small { display: block; color: var(--ink-muted); font-size: 0.8125rem; }
	.medals b { font-family: var(--font-head); font-size: 1.25rem; }
	@media (max-width: 1099px) { .page :global(.two) { grid-template-columns: minmax(0, 1fr); } }
	@media (max-width: 599px) {
		.page :global(section.card) { padding: var(--space-4); }
		.page :global(.tiles) { grid-template-columns: repeat(2, minmax(0, 1fr)); }
		.filters p { margin: 0; width: 100%; min-height: 0; }
		.page :global(.scroll th[scope='row']) { position: sticky; left: 0; background: var(--surface); max-width: 40vw; }
		.link { white-space: normal; }
	}
</style>
