<script lang="ts">
	import Play from '#lib/games/twenty-questions/Play.svelte';
	import GamePage from '#lib/games/ui/GamePage.svelte';

	const lessons = [
		'Entropy, and splits that cut a group in half',
		'Information gain with three answers',
		'Pure groups are better than equal groups',
		'Gain ratio, and why a tag is a bad question',
		'Building a tree, one branch at a time'
	];
</script>

<GamePage
	game="twenty-questions"
	intro="The game thinks of an animal, and you have only a few questions. Look at the answers, choose the question with the highest information gain, and find out what is hiding."
	{lessons}
>
	{#snippet play(level)}<Play number={level} />{/snippet}
</GamePage>
