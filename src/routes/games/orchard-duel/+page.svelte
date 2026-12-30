<script lang="ts">
	import Play from '#lib/games/orchard-duel/Play.svelte';
	import GamePage from '#lib/games/ui/GamePage.svelte';

	const lessons = [
		'Minimax with two moves',
		'Minimax with three moves',
		'Alpha-beta pruning',
		'Cuts for both players, α and β',
		'Move ordering'
	];
</script>

<GamePage
	game="orchard-duel"
	intro="You and a robot share a mango tree. You choose a branch, and then the robot chooses. Think about its move before you make yours, and cut the branches that do not matter."
	{lessons}
>
	{#snippet play(level)}<Play number={level} />{/snippet}
</GamePage>
