<script lang="ts">
	import Play from '#lib/games/city-courier/Play.svelte';
	import GamePage from '#lib/games/ui/GamePage.svelte';

	const lessons = [
		'Breadth-first search and depth-first search',
		'Path cost and uniform-cost search',
		'Greedy best-first search and A*',
		'Admissible heuristics'
	];
</script>

<GamePage
	game="city-courier"
	intro="You drive a delivery van. Choose a search algorithm, watch it find a route on the map, and deliver each parcel before the clock runs out."
	{lessons}
>
	{#snippet play(level)}<Play number={level} />{/snippet}
</GamePage>
