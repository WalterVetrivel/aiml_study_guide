<script lang="ts">
	/**
	 * The 8-puzzle with its two classic heuristics. Click a tile next to the blank
	 * to slide it. The table shows, for each tile, whether it is misplaced (h1)
	 * and how many moves it is from its goal square (h2). After Shuffle, A* runs
	 * with each heuristic so the node counts can be compared.
	 */
	import Figure from '#lib/viz/core/Figure.svelte';
	import { Shuffle, RotateCcw } from '@lucide/svelte';
	import { mulberry32 } from '#lib/viz/core/random';
	import { aStar, eightPuzzle, manhattan, misplacedTiles } from '#lib/engines/search';

	/** The textbook's goal: blank in the top-left corner */
	const puzzleGoal = '012345678';

	const TEXTBOOK = '724506831';
	let board = $state(TEXTBOOK);
	let seed = $state(0);
	/** An upper bound on the moves needed to solve the board, known after Shuffle */
	let bound = $state(Infinity);

	const blank = $derived(board.indexOf('0'));
	const h1 = $derived(misplacedTiles(board, puzzleGoal));
	const h2 = $derived(manhattan(board, puzzleGoal));

	const rows = $derived(
		[...'12345678'].map((t) => {
			const i = board.indexOf(t);
			const j = puzzleGoal.indexOf(t);
			const d = Math.abs(Math.floor(i / 3) - Math.floor(j / 3)) + Math.abs((i % 3) - (j % 3));
			return { t, misplaced: i !== j, d };
		})
	);

	function adjacent(i: number, j: number) {
		const dr = Math.abs(Math.floor(i / 3) - Math.floor(j / 3));
		const dc = Math.abs((i % 3) - (j % 3));
		return dr + dc === 1;
	}

	function slide(i: number) {
		if (!adjacent(i, blank)) return;
		const arr = [...board];
		[arr[i], arr[blank]] = [arr[blank], arr[i]];
		board = arr.join('');
		bound += 1;
	}

	function reset() {
		board = TEXTBOOK;
		bound = Infinity;
	}

	function shuffle() {
		seed += 1;
		const rand = mulberry32(seed * 7919);
		let b = puzzleGoal;
		let prev = -1;
		for (let k = 0; k < 14; k++) {
			const z = b.indexOf('0');
			const moves = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter((i) => adjacent(i, z) && i !== prev);
			const i = moves[Math.floor(rand() * moves.length)];
			const arr = [...b];
			[arr[i], arr[z]] = [arr[z], arr[i]];
			prev = z;
			b = arr.join('');
		}
		board = b;
		bound = 14;
	}

	// Solve live only when the board is known to be close to the goal; the
	// textbook start needs 26 moves, too many for A* with h1 in the browser
	const comparison = $derived.by(() => {
		if (bound > 18) return null;
		const r1 = aStar(eightPuzzle(board, 'misplaced', puzzleGoal));
		const r2 = aStar(eightPuzzle(board, 'manhattan', puzzleGoal));
		return { moves: r2.cost ?? 0, n1: r1.expanded, n2: r2.expanded };
	});
</script>

<Figure
	title="Heuristics for the 8-puzzle"
	summary="h1 counts the tiles that are out of place. h2 adds up, for each tile, the number of horizontal and vertical moves to its goal square (Manhattan distance). The blank is not counted. Click a tile next to the blank to slide it."
>
	{#snippet visual()}
		<div class="boards">
			<div>
				<p class="cap">Current state</p>
				<div
					class="board"
					role="group"
					aria-label="Puzzle. Click a tile next to the blank to move it."
				>
					{#each [...board] as t, i (i)}
						{#if t === '0'}
							<span class="cell blank"><span class="visually-hidden">blank</span></span>
						{:else}
							{@const misplaced = puzzleGoal[i] !== t}
							<button
								type="button"
								class="cell"
								class:misplaced
								disabled={!adjacent(i, blank)}
								aria-label={`Tile ${t}${misplaced ? ', misplaced' : ''}${adjacent(i, blank) ? ', can move' : ''}`}
								onclick={() => slide(i)}
							>
								{t}
							</button>
						{/if}
					{/each}
				</div>
			</div>
			<div>
				<p class="cap">Goal state</p>
				<div class="board goal" aria-label="Goal: blank 1 2, 3 4 5, 6 7 8.">
					{#each [...puzzleGoal] as t, i (i)}
						<span class="cell" class:blank={t === '0'}>{t === '0' ? '' : t}</span>
					{/each}
				</div>
			</div>
		</div>
		<p class="key"><span class="swatch"></span> A dashed tile is misplaced.</p>
	{/snippet}

	{#snippet controls()}
		<div class="score">
			<p><strong>h1</strong> (misplaced tiles) = <strong class="big">{h1}</strong></p>
			<p><strong>h2</strong> (Manhattan distance) = <strong class="big">{h2}</strong></p>
		</div>
		<div class="btns">
			<button type="button" class="btn" onclick={shuffle}>
				<Shuffle size={16} aria-hidden="true" /> Shuffle
			</button>
			<button type="button" class="btn" onclick={reset}>
				<RotateCcw size={16} aria-hidden="true" /> Textbook start
			</button>
		</div>
		<div aria-live="polite" class="cmp">
			{#if board === puzzleGoal}
				<p>This is the goal: both heuristics are 0.</p>
			{:else if comparison}
				<p>
					A* solves this in <strong>{comparison.moves}</strong> moves. It expands
					<strong>{comparison.n1}</strong> nodes with h1 and <strong>{comparison.n2}</strong> with h2.
				</p>
			{:else if board === TEXTBOOK}
				<p>
					The optimal solution from this start takes <strong>26</strong> moves. Both heuristics are far
					below 26, because both are admissible.
				</p>
			{:else}
				<p>Choose Shuffle to compare how many nodes A* expands with each heuristic.</p>
			{/if}
		</div>
	{/snippet}

	{#snippet table()}
		<table>
			<thead><tr><th>Tile</th><th>Misplaced (h1)</th><th>Distance (h2)</th></tr></thead>
			<tbody>
				{#each rows as r (r.t)}
					<tr><td>{r.t}</td><td>{r.misplaced ? 1 : 0}</td><td>{r.d}</td></tr>
				{/each}
				<tr><td>Total</td><td>{h1}</td><td>{h2}</td></tr>
			</tbody>
		</table>
	{/snippet}

	{#snippet results()}
		<p>
			<strong>Per tile, h2:</strong>
			{rows.map((r) => `${r.t}→${r.d}`).join(', ')}. Sum = {h2}.
		</p>
	{/snippet}
</Figure>

<style>
	.boards {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: var(--space-6);
	}

	.cap {
		font-weight: 600;
		margin-bottom: var(--space-2);
		text-align: center;
	}

	.board {
		display: grid;
		grid-template-columns: repeat(3, 56px);
		grid-template-rows: repeat(3, 56px);
		gap: 4px;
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
		font-size: 1.5rem;
		font-weight: 600;
	}

	button.cell:not([disabled]) {
		cursor: pointer;
		background: var(--second-tint);
	}

	button.cell[disabled] {
		opacity: 1;
	}

	.cell.misplaced {
		outline: 3px dashed var(--incorrect);
		outline-offset: -8px;
	}

	.cell.blank {
		background: transparent;
	}

	.goal .cell {
		background: var(--surface-muted);
	}

	.goal .cell.blank {
		background: transparent;
	}

	.key {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: var(--space-2);
		margin-top: var(--space-3);
		font-size: var(--text-small);
	}

	.swatch {
		width: 16px;
		height: 16px;
		border: 2px dashed var(--incorrect);
	}

	.score p {
		margin: 0 0 var(--space-1);
	}

	.big {
		font-size: var(--text-sub);
	}

	.btns {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
		margin: var(--space-3) 0;
	}

	.cmp p {
		margin: 0;
		font-size: var(--text-small);
	}
</style>
