<script lang="ts">
	import { ArrowRight, ExternalLink, FolderGit2, NotebookPen } from '@lucide/svelte';
	import { SITE_NAME, unitByNumber } from '#lib/data/nav';
	import Code from '#lib/components/labs/Code.svelte';
	import LabNote from '#lib/components/labs/LabNote.svelte';
	import { COLAB, experiments, labPath, labs, labTopics, LAB_REPO, type Lab } from '#lib/data/labs';
	import { href } from '#lib/paths';

	const repoName = LAB_REPO.split('/').at(-1);
	const colabSetup = `!git clone ${LAB_REPO}\n%cd ${repoName}/notebooks`;

	const accent = (lab: Lab) => unitByNumber(labTopics(lab)[0].unit).accent;
</script>

<svelte:head>
	<title>Labs | {SITE_NAME}</title>
	<meta
		name="description"
		content="The lab exercises with their aim, algorithm, explained Python code, outputs and results."
	/>
</svelte:head>

<div class="page">
	<h1>Labs</h1>
	<p class="lead">
		The {experiments.length} experiments of the lab course, as {labs.length} exercises. Each page has
		the aim, the algorithm, the program in small parts with an explanation of each part, the outputs and
		how to read them, and the result.
	</p>

	<LabNote />

	<section aria-labelledby="setup">
		<h2 id="setup">Run the programs yourself</h2>
		<div class="card setup">
			<ol>
				<li>Download the lab repository from GitHub. It has all the notebooks and datasets.</li>
				<li>
					In the repository folder, run <code>pip install --upgrade -r requirements.txt</code>
				</li>
				<li>
					Run <code>jupyter notebook</code> and open a notebook from the <code>notebooks</code> folder.
				</li>
			</ol>
			<p>
				Keep the <code>notebooks</code> and <code>Datasets</code> folders side by side, because the programs
				read their data from there.
			</p>
			<a class="btn primary" href={LAB_REPO} target="_blank" rel="noopener noreferrer">
				<FolderGit2 size={18} aria-hidden="true" />
				Open the lab repository
				<ExternalLink size={16} aria-hidden="true" />
				<span class="visually-hidden">(opens in a new tab)</span>
			</a>
		</div>
	</section>

	<section aria-labelledby="colab">
		<h2 id="colab">Or run them on Google Colab</h2>
		<div class="card setup">
			<p>
				You can also run the notebooks on Google Colab. It runs in the browser, so there is nothing
				to install. You need a Google account.
			</p>
			<ol>
				<li>
					Open Google Colab and choose <strong>File</strong>, then <strong>Open notebook</strong>,
					then <strong>GitHub</strong>.
				</li>
				<li>
					Paste <code>{LAB_REPO}</code> in the search box and choose a notebook.
				</li>
				<li>
					Add a code cell at the top with these two lines and run it first. It downloads the
					datasets and opens the folder that the programs read them from.
				</li>
			</ol>
			<div class="cell">
				<Code><pre><code>{colabSetup}</code></pre></Code>
			</div>
			<p>
				For exercise 3, also run <code>%pip install pgmpy</code> before the program.
			</p>
			<a class="btn primary" href={COLAB} target="_blank" rel="noopener noreferrer">
				<NotebookPen size={18} aria-hidden="true" />
				Open Google Colab
				<ExternalLink size={16} aria-hidden="true" />
				<span class="visually-hidden">(opens in a new tab)</span>
			</a>
		</div>
	</section>

	<section aria-labelledby="exercises">
		<h2 id="exercises">Exercises</h2>
		<div class="card list">
			{#each experiments as experiment (experiment.number)}
				<div class="experiment {accent(experiment.labs[0])}">
					<h3>
						<span class="index">{experiment.number}</span>
						{experiment.title}
					</h3>
					<ul>
						{#each experiment.labs as lab (lab.slug)}
							<li>
								<a class="nudge" href={href(labPath(lab))}>
									<span class="text">
										<span class="title">
											{#if experiment.labs.length > 1}{lab.no}{/if}
											{lab.title}
										</span>
										<span class="desc">{lab.summary}</span>
									</span>
									<ArrowRight size={20} aria-hidden="true" />
								</a>
							</li>
						{/each}
					</ul>
				</div>
			{/each}
		</div>
	</section>
</div>

<style>
	.page {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-5);
		padding: var(--space-4) 0 var(--space-6);
	}

	section {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-3);
	}

	.setup {
		display: grid;
		gap: var(--space-3);
		justify-items: start;
		padding: var(--space-5);
	}

	.setup ol {
		margin: 0;
		padding-left: var(--space-5);
	}

	.setup li + li {
		margin-top: var(--space-2);
	}

	.setup :is(li, p) code {
		overflow-wrap: anywhere;
	}

	.cell {
		width: 100%;
		min-width: 0;
	}

	.cell :global(pre) {
		margin: 0;
		padding: var(--space-3) var(--space-4);
	}

	.list {
		overflow: hidden;
		padding: 0;
	}

	.experiment {
		display: grid;
		grid-template-columns: minmax(0, 2fr) minmax(0, 5fr);
	}

	.experiment + .experiment {
		border-top: var(--border);
	}

	h3 {
		display: flex;
		align-items: center;
		align-self: start;
		gap: var(--space-3);
		padding: var(--space-3) var(--space-4);
		font-size: var(--text-body);
	}

	.index {
		display: grid;
		flex: none;
		place-items: center;
		width: 36px;
		height: 36px;
		border-radius: var(--radius);
		background: var(--accent);
	}

	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}

	ul > li + li {
		border-top: var(--border-small);
	}

	ul a {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: var(--space-4);
		align-items: center;
		padding: var(--space-3) var(--space-4);
		text-decoration: none;
	}

	ul a:focus-visible {
		outline-offset: -3px;
	}

	.text {
		display: grid;
	}

	.title {
		font-weight: 600;
	}

	.desc {
		font-size: var(--text-small);
	}

	@media (max-width: 759px) {
		.experiment {
			grid-template-columns: minmax(0, 1fr);
		}

		h3 {
			padding-bottom: 0;
		}
	}
</style>
