<script lang="ts">
	import Play from '#lib/games/stick-detective/Play.svelte';
	import GamePage from '#lib/games/ui/GamePage.svelte';

	const lessons = [
		'Prior, likelihood and posterior',
		'A new clue changes the probability again',
		'Why a rare illness gives many false alarms',
		'Decisions with probability and cost'
	];
</script>

<GamePage
	game="stick-detective"
	intro="Someone took the last samosa. Look at the clues, work out how likely each suspect is to be guilty, and keep the trust of the college."
	{lessons}
>
	{#snippet play(level)}<Play number={level} />{/snippet}
</GamePage>
