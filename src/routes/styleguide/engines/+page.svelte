<script lang="ts">
	import { SITE_NAME } from '#lib/data/nav';
	import GraphSearchFigure from '#lib/engines/search/GraphSearchFigure.svelte';
	import GridSearchFigure from '#lib/engines/search/GridSearchFigure.svelte';
	import GameTreeFigure from '#lib/engines/games/GameTreeFigure.svelte';
	import CspFigure from '#lib/engines/csp/CspFigure.svelte';
	import TruthTableFigure from '#lib/engines/logic/TruthTableFigure.svelte';
	import ResolutionFigure from '#lib/engines/logic/ResolutionFigure.svelte';
	import BayesNetFigure from '#lib/engines/bayes/BayesNetFigure.svelte';
	import GridworldFigure from '#lib/engines/rl/GridworldFigure.svelte';
	import DecisionTreeFigure from '#lib/engines/ml/DecisionTreeFigure.svelte';
	import KMeansFigure from '#lib/engines/ml/KMeansFigure.svelte';
</script>

<svelte:head>
	<title>Engines | {SITE_NAME}</title>
</svelte:head>

<div class="page">
	<h1>Engines</h1>
	<p class="lead">
		The interactive figures that topic pages reuse. Each one runs a tested algorithm in the browser
		and replays it step by step.
	</p>

	<section>
		<h2 id="search">Search</h2>
		<GraphSearchFigure />
		<GridSearchFigure />
	</section>
	<section>
		<h2 id="games">Adversarial search</h2>
		<GameTreeFigure />
	</section>
	<section>
		<h2 id="csp">Constraint satisfaction</h2>
		<CspFigure />
	</section>
	<section>
		<h2 id="logic">Logic</h2>
		<TruthTableFigure />
		<ResolutionFigure />
	</section>
	<section>
		<h2 id="bayes">Bayesian networks</h2>
		<BayesNetFigure />
	</section>
	<section>
		<h2 id="rl">Reinforcement learning</h2>
		<GridworldFigure />
	</section>
	<section>
		<h2 id="ml">Machine learning</h2>
		<DecisionTreeFigure />
		<KMeansFigure />
	</section>
</div>

<style>
	.page {
		display: grid;
		gap: var(--space-5);
		padding: var(--space-4) 0 var(--space-6);
	}

	section {
		display: grid;
		gap: var(--space-5);
	}
</style>
