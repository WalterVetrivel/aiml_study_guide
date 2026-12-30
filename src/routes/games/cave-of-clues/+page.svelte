<script lang="ts">
	import Play from '#lib/games/cave-of-clues/Play.svelte';
	import GamePage from '#lib/games/ui/GamePage.svelte';

	const lessons = [
		'Propositions and modus tollens',
		'What ∨ tells you',
		'Modus ponens and modus tollens',
		"De Morgan's laws",
		'Entailment (KB ⊨ α) and checking every case'
	];
</script>

<GamePage
	game="cave-of-clues"
	intro="A gem shines at the end of a dark cave, but there are pits and a hungry monster on the way. Feel the breeze, prove which rooms are safe, and never step on a guess."
	{lessons}
>
	{#snippet play(level)}<Play number={level} />{/snippet}
</GamePage>
