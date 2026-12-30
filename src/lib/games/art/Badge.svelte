<script lang="ts">
	/** The medal for finishing a game. The name beside it says which one. */
	import type { GameId } from '../games';
	import Medal from './Medal.svelte';

	let { game, earned = false }: { game: GameId; earned?: boolean } = $props();
	const marks: Record<GameId, string> = {
		'dust-duty':
			'M-17 5a17 7 0 0 0 34 0a17 7 0 0 0 -34 0M-11 0V-6a11 11 0 0 1 22 0V0M-4 -7h.1M4 -7h.1',
		'city-courier': 'M-15 10L-4 -2L6 6L15 -10M7 -11H16V-2',
		'stick-detective': 'M7 7L15 15M10 -3a11 11 0 1 1 -22 0a11 11 0 1 1 22 0',
		'dont-get-fired': 'M-16 13H16M-11 8V1M-1 8V-6M9 8V-13',
		'orchard-duel':
			'M0 15V6L-10 -3M0 6L10 -3M-10 -3L-15 -11M-10 -3L-5 -11M10 -3L5 -11M10 -3L15 -11',
		'timetable-tamer': 'M-14 -10H14V13H-14zM-14 -3H14M-7 -15V-10M7 -15V-10M-6 5L-1 9L7 1',
		'cave-of-clues': 'M-16 -7L-9 -15H9L16 -7L0 15zM-16 -7H16M-5 -7L0 15L5 -7',
		'foggy-valley': 'M-17 -12Q-13 14 0 14T17 -12M-17 -12L-9 3L-2 11M-1 14V-8L9 -4L-1 0',
		'twenty-questions': 'M-9 -8a9 9 0 1 1 13 8q-4 2 -4 7M0 15h.1',
		'pizza-hubs': 'M0 16L-15 -9Q0 -17 15 -9zM-12 -4Q0 -10 12 -4M-3 1h.1M4 -2h.1M0 7h.1'
	};
</script>

<Medal {earned}><path d={marks[game]} /></Medal>

<style>
	path {
		fill: none;
		stroke: var(--mark);
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-width: 4;
	}
</style>
