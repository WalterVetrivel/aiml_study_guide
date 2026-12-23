<script lang="ts">
	/**
	 * The whole game tree from a late tic-tac-toe position, with the minimax
	 * value beside every board. The best line of play is drawn thicker.
	 */
	import Figure from '#lib/viz/core/Figure.svelte';
	import { layoutTree } from '#lib/engines/tree/layout';
	import { moves, play, solve, toMove, utility, winner, type Board } from './tictactoe';

	let { title, board }: { title: string; board: Board } = $props();

	interface Node {
		/** The squares played so far; two orders of play can end in the same board */
		id: string;
		parent: string | null;
		board: Board;
		/** The square just played, or -1 at the root */
		square: number;
		value: number;
		best: boolean;
	}

	const nodes = $derived.by(() => {
		const out: Node[] = [];
		const walk = (b: Board, id: string, parent: string | null, square: number, best: boolean) => {
			const { value, move } = solve(b, false);
			out.push({ id, parent, board: b, square, value, best });
			if (utility(b) === null)
				for (const m of moves(b)) walk(play(b, m), `${id}${m}`, id, m, best && m === move);
		};
		walk(board, 'start', null, -1, true);
		return out;
	});
	const layout = $derived(layoutTree(nodes));
	const GAP = 150;
	const LEVEL = 128;
	const CELL = 22;
	const at = $derived(
		new Map(layout.nodes.map((n) => [n.id, { x: 60 + n.x * GAP, y: 10 + n.depth * LEVEL }]))
	);
	const width = $derived((layout.width - 1) * GAP + 150);
	const height = $derived((layout.depth - 1) * LEVEL + 100);
	const sign = (v: number) => (v > 0 ? '+1' : v < 0 ? '−1' : '0');
	const result = (b: Board) => {
		if (utility(b) === null) return '';
		const w = winner(b);
		return w ? `${w} wins` : 'Draw';
	};
	const turn = (b: Board) => (toMove(b) === 'X' ? 'O' : 'X');
</script>

<Figure
	{title}
	summary="The number beside each board is its minimax value for X. The shaded square is the last move. The thick line is the best move."
>
	{#snippet visual()}
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<div class="scroll" role="region" aria-label="Game tree" tabindex="0">
			<svg
				viewBox={`0 0 ${width} ${height}`}
				role="img"
				aria-label={`Game tree. The value of the first board is ${sign(nodes[0].value)}.`}
			>
				{#each nodes as n (n.id)}
					{#if n.parent}
						{@const p = at.get(n.parent)!}
						{@const q = at.get(n.id)!}
						<line class:best={n.best} x1={p.x} y1={p.y + CELL * 3 + 3} x2={q.x} y2={q.y - 3} />
					{/if}
				{/each}
				{#each nodes as n (n.id)}
					{@const p = at.get(n.id)!}
					<g transform={`translate(${p.x - CELL * 1.5},${p.y})`}>
						{#each [...n.board] as mark, i (i)}
							<rect
								class:last={i === n.square}
								x={(i % 3) * CELL}
								y={Math.floor(i / 3) * CELL}
								width={CELL}
								height={CELL}
							/>
							{#if mark !== '.'}
								<text
									class="mark"
									x={((i % 3) + 0.5) * CELL}
									y={(Math.floor(i / 3) + 0.5) * CELL}
									dy="0.35em"
									text-anchor="middle"
								>
									{mark}
								</text>
							{/if}
						{/each}
						<text class="value" x={CELL * 3 + 8} y={CELL * 1.5} dy="0.35em">{sign(n.value)}</text>
						<text class="result" x={CELL * 1.5} y={CELL * 3 + 17} text-anchor="middle">
							{result(n.board)}
						</text>
					</g>
				{/each}
			</svg>
		</div>
	{/snippet}

	{#snippet table()}
		<table>
			<thead><tr><th>Last move</th><th>After</th><th>Value for X</th><th>Result</th></tr></thead>
			<tbody>
				{#each nodes.slice(1) as n (n.id)}
					{@const before = nodes.find((p) => p.id === n.parent)!}
					<tr>
						<td>{turn(n.board)} plays {n.square + 1}</td>
						<td>
							{before.square < 0 ? 'Start' : `${turn(before.board)} plays ${before.square + 1}`}
						</td>
						<td>{sign(n.value)}</td>
						<td>{result(n.board) || 'Not over'}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	{/snippet}
</Figure>

<style>
	.scroll {
		overflow-x: auto;
	}

	svg {
		display: block;
		width: 100%;
		min-width: 520px;
		max-width: 720px;
		height: auto;
		margin: 0 auto;
		font-family: var(--font-sans);
		fill: var(--ink);
	}

	line {
		stroke: var(--ink-muted);
		stroke-width: 2;
	}

	line.best {
		stroke: var(--correct);
		stroke-width: 6;
	}

	rect {
		fill: var(--surface);
		stroke: var(--ink-muted);
	}

	rect.last {
		fill: var(--second-tint);
	}

	.mark {
		font-size: 15px;
		font-weight: 600;
	}

	.value {
		font-size: 17px;
		font-weight: 700;
	}

	.result {
		font-size: 13px;
		font-weight: 600;
	}
</style>
