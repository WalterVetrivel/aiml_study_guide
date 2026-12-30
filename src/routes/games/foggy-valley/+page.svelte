<script lang="ts">
	import Play from '#lib/games/foggy-valley/Play.svelte';
	import GamePage from '#lib/games/ui/GamePage.svelte';

	const lessons = [
		'What the learning rate does',
		'Overshooting and diverging',
		'Batch, mini-batch and stochastic gradient descent',
		'A learning rate that becomes smaller',
		'Local minima, and how noise helps'
	];
</script>

<GamePage
	game="foggy-valley"
	intro="You are on a hill in thick fog, and the camp is somewhere below. Feel the slope, choose how long your steps are, and reach the lowest point before dark."
	{lessons}
>
	{#snippet play(level)}<Play number={level} />{/snippet}
</GamePage>
