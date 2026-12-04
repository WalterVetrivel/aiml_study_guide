<script lang="ts">
	import { units, topicById, topicPath, SITE_NAME } from '#lib/data/nav';
	import { syllabus } from '#lib/data/syllabus';
	import { href } from '#lib/paths';
</script>

<svelte:head>
	<title>Syllabus map | {SITE_NAME}</title>
</svelte:head>

<div class="syllabus">
	<h1>Syllabus map</h1>
	<p class="lead">
		Every syllabus line, and every extra topic taught in the unit notes, with the page that teaches
		it. Both kinds are part of the course.
	</p>

	{#each units as unit (unit.id)}
		<section class={unit.accent} aria-labelledby={`map-${unit.slug}`}>
			<h2 id={`map-${unit.slug}`}>
				<a href={href(`/${unit.slug}`)}>Unit {unit.number}: {unit.title}</a>
			</h2>
			<div class="table-wrap">
				<table>
					<thead>
						<tr>
							<th scope="col">Topic</th><th scope="col">From</th><th scope="col">Taught in</th>
						</tr>
					</thead>
					<tbody>
						{#each syllabus[unit.number] as line (line.text)}
							<tr>
								<td>{line.text}</td>
								<td>
									<span class="tag" class:filled={line.kind === 'syllabus'}>
										{line.kind === 'syllabus' ? 'Syllabus' : 'Unit notes'}
									</span>
								</td>
								<td>
									<ul>
										{#each line.topics as id (id)}
											{@const topic = topicById(id)}
											{#if topic}
												<li>
													{#if topic.status === 'ready'}
														<a href={href(topicPath(topic))}>{topic.title}</a>
													{:else}
														{topic.title} <span class="soon">(coming soon)</span>
													{/if}
												</li>
											{/if}
										{/each}
									</ul>
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</section>
	{/each}
</div>

<style>
	.syllabus {
		display: grid;
		gap: var(--space-6);
		padding: var(--space-4) 0 var(--space-6);
	}

	.lead {
		max-width: var(--measure);
	}

	section {
		display: grid;
		gap: var(--space-3);
	}

	h2 a {
		text-decoration: none;
		border-bottom: 6px solid var(--accent);
	}

	.table-wrap {
		overflow-x: auto;
		border: var(--border);
		background: var(--surface);
	}

	th,
	td {
		border: var(--border-small);
		padding: var(--space-2) var(--space-3);
		text-align: left;
		vertical-align: top;
	}

	th {
		background: var(--ink);
		color: var(--paper);
	}

	td:first-child {
		font-weight: 600;
		min-width: 14rem;
	}

	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}

	.soon {
		color: var(--ink-muted);
		font-size: var(--text-small);
	}
</style>
