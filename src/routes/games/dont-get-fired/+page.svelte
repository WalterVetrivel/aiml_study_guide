<script lang="ts">
	import Play from '#lib/games/dont-get-fired/Play.svelte';
	import GamePage from '#lib/games/ui/GamePage.svelte';

	const lessons = [
		'Regression or classification',
		'Clustering and association rules',
		'Recall, and models that can explain themselves',
		'Overfitting, lasso and cross-validation'
	];
</script>

<GamePage
	game="dont-get-fired"
	intro="You are the new analyst, and the boss is strict. In each quarter of the year you get two tasks. Choose the type of problem, the model and the reason. Then the model works on new cases, and its right answers earn money."
	{lessons}
>
	{#snippet play(level)}<Play number={level} />{/snippet}
</GamePage>
