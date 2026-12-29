<script lang="ts">
	import Play from '#lib/games/dust-duty/Play.svelte';
	import GamePage from '#lib/games/ui/GamePage.svelte';

	const lessons = [
		'A simple reflex agent and its rules',
		'The performance measure, and why an agent needs memory',
		'Partial observability and the model-based agent',
		'Rationality depends on the environment',
		'Goal-based and utility-based agents'
	];
</script>

<GamePage
	game="dust-duty"
	intro="You program a robot vacuum cleaner. Choose “if this, then that” cards, run the robot, and see if your rules are good enough."
	{lessons}
>
	{#snippet play(level)}<Play number={level} />{/snippet}
</GamePage>
