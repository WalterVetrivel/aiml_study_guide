<script lang="ts">
	/** One unit quiz in depth: how the scores spread, which topics are hard, and who has cleared it */
	import { Microscope } from '@lucide/svelte';
	import OptionGroup from '#lib/components/ui/OptionGroup.svelte';
	import { isClear } from '#lib/data/achievements';
	import { topicsForUnit, topicPath, units } from '#lib/data/nav';
	import { href } from '#lib/paths';
	import { ago, daysSince, groupOf, mean, pct, type Student } from './students';

	let { list, onstudent }: { list: Student[]; onstudent: (id: string) => void } = $props();
	let number = $state(1);
	let group = $state<'cleared' | 'failed' | 'none'>('cleared');
	let shown = $state(10);
	const unit = $derived(units.find((u) => u.number === number)!);

	const rows = $derived(
		list.map((s) => {
			const tries = s.attempts.filter((a) => a.quiz === unit.slug);
			const top = tries.reduce<(typeof tries)[0] | undefined>(
				(b, a) => (b && b.score / b.total >= a.score / a.total ? b : a),
				undefined
			);
			// The list is newest first
			const passed = tries.findLast((a) => isClear(a.score, a.total));
			return {
				s,
				tries: tries.length,
				top,
				share: top ? top.score / top.total : 0,
				first: tries.at(-1),
				passed
			};
		})
	);
	const took = $derived(
		rows
			.filter((r) => r.top)
			.sort((a, b) => b.share - a.share || a.tries - b.tries || a.s.name.localeCompare(b.s.name))
	);
	const people = $derived({
		cleared: took.filter((r) => r.passed),
		failed: took.filter((r) => !r.passed),
		none: rows.filter((r) => !r.top).sort((a, b) => a.s.name.localeCompare(b.s.name))
	});

	const bands = [
		['Below 40%', 0, 0.4],
		['40 to 59%', 0.4, 0.6],
		['60 to 79%', 0.6, 0.8],
		['80 to 99%', 0.8, 1],
		['100%', 1, 2]
	] as const;
	const spread = $derived(
		bands.map(([label, from, to]) => ({
			label,
			cleared: from >= 0.8,
			n: took.filter((r) => r.share >= from && r.share < to).length
		}))
	);
	const most = $derived(Math.max(1, ...spread.map((b) => b.n)));

	const parts = [
		{ key: 'first', label: 'Cleared at the first try' },
		{ key: 'later', label: 'Cleared after more tries' },
		{ key: 'stuck', label: 'Not cleared yet' }
	] as const;
	const hard = $derived(
		topicsForUnit(number)
			.map((topic) => {
				const n = { first: 0, later: 0, stuck: 0 };
				for (const s of list) {
					const record = s.study.topics[topic.id];
					if (!record) continue;
					n[!record.cleared ? 'stuck' : record.improved ? 'later' : 'first']++;
				}
				const all = n.first + n.later + n.stuck;
				return { topic, ...n, all, share: all ? (n.later + n.stuck) / all : 0 };
			})
			.sort((a, b) => b.share - a.share)
	);
</script>

<section class="card lively">
	<h2><Microscope size={22} aria-hidden="true" /> Unit quiz in depth</h2>
	<OptionGroup
		legend="Unit"
		options={units.map((u) => ({ value: u.number, label: `Unit ${u.number}` }))}
		value={number}
		onchange={(n: number) => {
			number = n;
			shown = 10;
			group = 'cleared';
		}}
	/>
	<h3>Unit {unit.number}: {unit.title}</h3>
	<dl class="tiles inner">
		<div>
			<dt>Took the quiz</dt>
			<dd>{took.length} <small>of {list.length}</small></dd>
		</div>
		<div>
			<dt>Cleared it</dt>
			<dd>{people.cleared.length} <small>of {took.length}</small></dd>
		</div>
		<div>
			<dt>Average best score</dt>
			<dd>{took.length ? pct(mean(took.map((r) => r.share))) : '–'}</dd>
		</div>
		<div>
			<dt>Average first score</dt>
			<dd>{took.length ? pct(mean(took.map((r) => r.first!.score / r.first!.total))) : '–'}</dd>
		</div>
	</dl>

	<div class="two">
		<div class="part">
			<h4>Best scores</h4>
			<p class="hint">How many students reached each score. 80% clears the quiz.</p>
			<ul class="spread">
				{#each spread as b (b.label)}
					<li>
						<span>{b.label}</span><span class="track" aria-hidden="true">
							<span class="fill" class:below={!b.cleared} style:width={`${(b.n / most) * 100}%`}
							></span>
						</span><strong>{b.n}</strong>
					</li>
				{/each}
			</ul>
		</div>
		<div class="part">
			<h4>Where students struggle</h4>
			<p class="hint">
				From the quiz of each topic, hardest first. The number is the share who needed more than one
				try or have not cleared it.
			</p>
			<ul class="key" aria-hidden="true">
				{#each parts as p (p.key)}<li><i class={p.key}></i>{p.label}</li>{/each}
			</ul>
			<ul class={['topics', unit.accent]}>
				{#each hard as h (h.topic.id)}
					<li>
						<a class="nudge" href={href(topicPath(h.topic))}>
							<span class="name">{h.topic.title}</span>
							<span class="track stack" aria-hidden="true">
								{#each parts as p (p.key)}{#if h[p.key]}<span
											class={p.key}
											style:flex-grow={h[p.key]}
											title={`${p.label}: ${h[p.key]}`}
										></span>{/if}{/each}
							</span>
							<strong>{h.all ? pct(h.share) : '–'}</strong>
							<small>
								{h.all
									? `${h.first} at the first try, ${h.later} after more, ${h.stuck} not yet`
									: 'Nobody has taken this quiz yet'}
							</small>
						</a>
					</li>
				{/each}
			</ul>
		</div>
	</div>

	<div class="part">
		<h4>Students</h4>
		<OptionGroup
			legend="Students to show"
			options={[
				{ value: 'cleared', label: `Cleared (${people.cleared.length})` },
				{ value: 'failed', label: `Not cleared yet (${people.failed.length})` },
				{ value: 'none', label: `Not taken (${people.none.length})` }
			]}
			value={group}
			onchange={(g: typeof group) => {
				group = g;
				shown = 10;
			}}
		/>
		{#if people[group].length}
			<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
			<div class="scroll" role="region" aria-label={`Students, unit ${number} quiz`} tabindex="0">
				<table>
					<thead>
						<tr>
							<th scope="col">Name</th><th scope="col">Section</th>{#if group !== 'none'}<th
									scope="col"
									class="n"
								>
									Best score
								</th><th scope="col" class="n">Attempts</th><th scope="col" class="n">
									{group === 'cleared' ? 'Cleared' : 'Last try'}
								</th>{/if}
						</tr>
					</thead>
					<tbody>
						{#each people[group].slice(0, shown) as r (r.s.id)}
							{@const at =
								group === 'cleared'
									? r.passed?.at
									: r.s.attempts.find((a) => a.quiz === unit.slug)?.at}
							<tr>
								<th scope="row">
									<button type="button" class="link" onclick={() => onstudent(r.s.id)}>
										{r.s.name}
									</button>
								</th>
								<td>{groupOf(r.s)}</td>
								{#if r.top}
									<td class="n">{r.top.score} of {r.top.total} ({pct(r.share)})</td><td class="n">
										{r.tries}
									</td><td class="n">{at ? ago(daysSince(at)) : '–'}</td>
								{/if}
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
			{#if people[group].length > shown}<button
					type="button"
					class="btn"
					onclick={() => (shown += 50)}
				>
					Show more ({people[group].length - shown} left)
				</button>{/if}
		{:else}<p>Nobody here.</p>{/if}
	</div>
</section>

<style>
	h2 {
		font-size: 1.25rem;
	}
	h4 {
		font-size: 1.0625rem;
	}
	.card > :global(fieldset),
	.part > :global(fieldset),
	.btn {
		justify-self: start;
	}
	section.card .two {
		row-gap: var(--space-6);
		margin-block: var(--space-4);
	}
	/* The right side starts under the third number, and the graph leaves room before it */
	@media (min-width: 1100px) {
		section.card .inner {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		.two > :first-child {
			padding-right: var(--space-8);
		}
	}
	.part {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		gap: var(--space-2);
	}
	section.card .inner > div {
		padding: 0;
	}
	.hint,
	small {
		color: var(--ink-muted);
		font-size: 0.875rem;
	}
	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.spread li,
	.topics a {
		display: grid;
		align-items: center;
		gap: var(--space-1) var(--space-3);
		margin: 0;
		padding: calc(var(--space-2) + 3px) 0;
		line-height: 1.3;
	}
	.topics li {
		margin: 0;
	}
	/* The colour of the row goes a little past the text on both sides */
	.topics a {
		margin-inline: calc(-1 * var(--space-4));
		padding-inline: var(--space-4);
		text-decoration: none;
	}
	.topics a:focus-visible {
		outline-offset: -3px;
	}
	.spread li {
		grid-template-columns: 6em minmax(0, 1fr) 2.5em;
	}
	.topics a {
		grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr) 3em;
	}
	.topics small {
		grid-column: 1 / -1;
	}
	li + li {
		border-top: var(--border-small);
	}
	strong {
		text-align: right;
		font-variant-numeric: tabular-nums;
	}
	a {
		color: var(--ink);
	}
	.name {
		text-decoration: underline;
		text-decoration-color: var(--line-control);
		text-underline-offset: 3px;
	}
	.track {
		display: flex;
		height: 14px;
	}
	.fill {
		border-radius: 0 4px 4px 0;
		background: var(--series-1);
	}
	.fill.below {
		background: var(--series-2);
	}
	.stack {
		gap: 2px;
	}
	.stack > span {
		flex: 0 0 0;
		min-width: 2px;
	}
	.stack > :last-child {
		border-radius: 0 4px 4px 0;
	}
	.key {
		display: flex;
		flex-wrap: wrap;
		gap: 4px var(--space-4);
		font-size: 0.875rem;
	}
	.key li {
		display: flex;
		align-items: center;
		gap: 6px;
		margin: 0;
		border: 0;
	}
	.key i {
		width: 12px;
		height: 12px;
		border-radius: 2px;
	}
	.first {
		background: var(--series-1);
	}
	.later {
		background: color-mix(in srgb, var(--series-1) 45%, var(--surface));
	}
	.stuck {
		background: var(--series-2);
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
		cursor: pointer;
	}
	@media (forced-colors: active) {
		.fill,
		.stack > span {
			background: CanvasText;
		}
	}
</style>
