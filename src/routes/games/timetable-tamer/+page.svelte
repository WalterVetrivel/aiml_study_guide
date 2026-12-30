<script lang="ts">
	import Play from '#lib/games/timetable-tamer/Play.svelte';
	import GamePage from '#lib/games/ui/GamePage.svelte';

	const lessons = [
		'Variables, domains and constraints',
		'Backtracking search',
		'Forward checking',
		'Minimum remaining values (MRV)',
		'Local search with min-conflicts'
	];
</script>

<GamePage
	game="timetable-tamer"
	intro="The college timetable is a wild monster, and every clash makes it angry. Give each class a time and a room, take back a bad choice, and look ahead before you run out of moves."
	{lessons}
>
	{#snippet play(level)}<Play number={level} />{/snippet}
</GamePage>
