<script lang="ts">
	/**
	 * Play tic-tac-toe as X (MAX) against a minimax O (MIN). Before each of your
	 * moves, every empty square shows the minimax value of playing there:
	 * +1 a forced win, 0 a draw, −1 a forced loss. The panel compares how many
	 * nodes plain minimax and alpha-beta examine from the current position.
	 */
	import Figure from '#lib/viz/core/Figure.svelte';
	import { RotateCcw } from '@lucide/svelte';
	import { moves, play, solve, toMove, utility, winner } from '#lib/engines/games/tictactoe';

	let board = $state('.........');

	const over = $derived(utility(board) !== null);
	const values = $derived.by(() => {
		if (over || toMove(board) !== 'X') return {};
		return Object.fromEntries(moves(board).map((i) => [i, solve(play(board, i)).value]));
	});
	const counts = $derived(
		over ? null : { minimax: solve(board, false).nodes, alphabeta: solve(board, true).nodes }
	);
	const fmtV = (v: number) => (v > 0 ? '+1' : v < 0 ? '−1' : '0');
	const status = $derived.by(() => {
		const w = winner(board);
		if (w === 'X') return 'You win.';
		if (w === 'O') return 'O wins: minimax never misses a forced win.';
		if (over) return 'Draw. With best play by both sides, tic-tac-toe is always a draw.';
		return 'Your move (X). Each empty square shows its minimax value for you.';
	});

	function move(i: number) {
		if (over || board[i] !== '.') return;
		let b = play(board, i);
		if (utility(b) === null) {
			const reply = solve(b).move;
			if (reply !== null) b = play(b, reply);
		}
		board = b;
	}
</script>

<Figure
	title="Minimax plays tic-tac-toe"
	summary="You are X, the MAX player. O is MIN and replies with the minimax move. The number in each empty square is the minimax value of playing there: +1 means X can force a win, 0 a draw and −1 a loss, if O plays perfectly."
>
	{#snippet visual()}
		<div class="board" role="group" aria-label="Tic-tac-toe board">
			{#each [...board] as c, i (i)}
				{#if c === '.'}
					<button type="button" class="cell" disabled={over} onclick={() => move(i)}>
						<span class="visually-hidden">
							Square {i + 1}, empty{values[i] !== undefined ? ', value' : ''}
						</span>
						{#if values[i] !== undefined}<span
								class="val"
								class:win={values[i] > 0}
								class:loss={values[i] < 0}
							>
								{fmtV(values[i])}
								<small>{values[i] > 0 ? 'win' : values[i] < 0 ? 'loss' : 'draw'}</small>
							</span>{/if}
					</button>
				{:else}
					<span class="cell mark"><span class="visually-hidden">Square {i + 1},</span> {c}</span>
				{/if}
			{/each}
		</div>
	{/snippet}

	{#snippet controls()}
		<p aria-live="polite"><strong>{status}</strong></p>
		{#if counts}
			<p class="small">
				Nodes examined to solve this position: <strong>
					{counts.minimax.toLocaleString('en')}
				</strong>
				with minimax, <strong>{counts.alphabeta.toLocaleString('en')}</strong> with alpha-beta.
			</p>
		{/if}
		<button type="button" class="btn" onclick={() => (board = '.........')}>
			<RotateCcw size={16} aria-hidden="true" /> New game
		</button>
	{/snippet}
</Figure>

<style>
	.board {
		display: grid;
		grid-template-columns: repeat(3, 72px);
		grid-template-rows: repeat(3, 72px);
		gap: 4px;
		width: max-content;
		margin: 0 auto;
		padding: 4px;
		border-radius: var(--radius);
		background: var(--edge);
	}

	.cell {
		display: grid;
		place-items: center;
		border: 0;
		border-radius: var(--radius);
		background: var(--surface);
		color: var(--ink);
		font: inherit;
		font-size: 2rem;
		font-weight: 600;
	}

	button.cell:not([disabled]) {
		cursor: pointer;
	}

	button.cell:not([disabled]):hover {
		background: var(--second-tint);
	}

	.val {
		display: grid;
		justify-items: center;
		line-height: 1.1;
		font-size: 0.95rem;
		font-weight: 600;
		color: var(--ink-muted);
	}

	.val small {
		font-size: 0.7rem;
		font-weight: 600;
	}

	.val.win {
		color: var(--correct);
	}

	.val.loss {
		color: var(--incorrect);
		text-decoration: line-through;
	}

	.small {
		font-size: var(--text-small);
	}
</style>
