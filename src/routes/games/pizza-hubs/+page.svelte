<script lang="ts">
	import Play from '#lib/games/pizza-hubs/Play.svelte';
	import GamePage from '#lib/games/ui/GamePage.svelte';

	const lessons = [
		'The two steps of k-means, by hand',
		'Why the starting centroids matter',
		'Choosing K with the elbow method',
		'What an outlier does to a mean',
		'Everything together'
	];
</script>

<GamePage
	game="pizza-hubs"
	intro="Hungry houses are waiting all over town. Decide how many pizza hubs to open and where they start, and let k-means move them before the pizzas get cold."
	{lessons}
>
	{#snippet play(level)}<Play number={level} />{/snippet}
</GamePage>
