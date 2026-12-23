<script lang="ts">
	/** The boards of an 8-puzzle solution in a row, with g, h and f under each. */
	import Figure from '#lib/viz/core/Figure.svelte';
	import { eightPuzzle, misplacedTiles, type Board } from './problems/puzzles';

	interface Props {
		title: string;
		start: Board;
		goal: Board;
		/** Moves of the blank */
		moves: string[];
	}

	let { title, start, goal, moves }: Props = $props();

	const boards = $derived.by(() => {
		const puzzle = eightPuzzle(start, 'misplaced', goal);
		const out = [{ move: 'Start', board: start, moved: '' }];
		for (const move of moves) {
			const from = out[out.length - 1].board;
			const next = puzzle
				.successors(from)
				.find((s) => s.action === `Blank ${move.toLowerCase()}`)!.state;
			// The tile that slides is the one now where the blank was
			out.push({ move, board: next, moved: next[from.indexOf('0')] });
		}
		return out.map((b, g) => ({ ...b, g, h: misplacedTiles(b.board, goal) }));
	});
	const words = (b: Board) =>
		[0, 3, 6].map((i) => [...b.slice(i, i + 3)].join(' ').replace('0', 'blank')).join(', ');
</script>

<Figure
	{title}
	summary="Each board is the state after one move of the blank. The shaded tile has just moved. g is the number of moves so far, and h is the number of misplaced tiles."
>
	{#snippet visual()}
		<ol>
			{#each boards as b (b.g)}
				<li>
					<p class="move">{b.move}</p>
					<div class="board" role="img" aria-label={`Board: ${words(b.board)}`}>
						{#each [...b.board] as tile, i (i)}
							<span class:blank={tile === '0'} class:moved={tile === b.moved}>
								{tile === '0' ? '' : tile}
							</span>
						{/each}
					</div>
					<p>g = {b.g}, h = {b.h}</p>
					<p class="f">f = {b.g + b.h}</p>
				</li>
			{/each}
		</ol>
	{/snippet}
</Figure>

<style>
	ol {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: var(--space-4);
		margin: 0;
		padding: 0;
		list-style: none;
		text-align: center;
		font-size: var(--text-small);
	}

	li {
		margin: 0;
	}

	.move,
	.f {
		font-weight: 600;
	}

	.board {
		display: grid;
		grid-template-columns: repeat(3, 32px);
		grid-auto-rows: 32px;
		gap: 2px;
		padding: 2px;
		margin: var(--space-1) 0;
		border-radius: var(--radius);
		background: var(--edge);
	}

	.board span {
		display: grid;
		place-items: center;
		background: var(--surface);
		font-size: 1rem;
		font-weight: 600;
	}

	.board .moved {
		background: var(--second-tint);
	}

	.board .blank {
		background: transparent;
	}
</style>
