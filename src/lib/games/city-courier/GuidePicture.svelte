<script lang="ts">
	/** The pictures of the How to play guide */
	import Van from '../art/Van.svelte';

	let { scene }: { scene: number | 'win' | 'lose' } = $props();
	const blocks = [
		[0, 70, 58],
		[62, 40, 50],
		[116, 84, 44],
		[164, 52, 58],
		[226, 92, 46],
		[276, 62, 56],
		[336, 34, 64]
	];
	const place = (i: number) => [50 + (i % 4) * 100, 46 + Math.floor(i / 4) * 66];
	const marks = [
		'waiting',
		'waiting',
		'',
		'',
		'route',
		'searched',
		'waiting',
		'',
		'route',
		'route',
		'route',
		'route'
	];
	const names = 'ABCDEFGHIJKL';
	const map = [...names].map((name, i) => ({ name, mark: marks[i], at: place(i) }));
</script>

{#snippet pin(x: number, y: number)}
	<g transform={`translate(${x},${y})`}>
		<path class="pin" d="M0 0q-20 -25 -20 -40a20 20 0 0 1 40 0q0 15 -20 40z" />
		<circle class="hole" cy="-40" r="8" />
	</g>
{/snippet}

{#snippet clock(x: number, y: number, late: boolean)}
	<g transform={`translate(${x},${y})`}>
		<circle class={['clock', { late }]} r="26" />
		<path class={['hand', { late }]} d={late ? 'M0 0V-17M0 0V-11' : 'M0 0V-17M0 0L11 7'} />
	</g>
{/snippet}

{#snippet street(top: number)}
	<rect class="sky" width="400" height="250" />
	{#each blocks as [x, y, w], i (x)}
		<rect class={`block-${i % 3}`} {x} y={y + top - 150} width={w} height="200" />
	{/each}
	<rect class="grass" y={top - 8} width="400" height="10" />
	<rect class="road" y={top} width="400" height="100" />
{/snippet}

{#if typeof scene === 'number'}
	<svg viewBox="0 0 400 250" aria-hidden="true" focusable="false">
		{#if scene === 0}
			{@render street(178)}
			<path class="lines" d="M0 214H400" />
			<g transform="translate(130,212) scale(1.5)"><Van driving /></g>
			{@render pin(330, 196)}
			{@render clock(360, 40, false)}
		{:else if scene === 1}
			<rect class="ground" width="400" height="250" />
			<path
				class="street"
				d="M50 46H350M50 112H350M50 178H350M50 46V178M150 46V178M250 46V178M350 46V178"
			/>
			<path class="found" d="M50 112V178H350" />
			{#each map as { name, mark, at: [x, y] } (name)}
				<g transform={`translate(${x},${y})`}>
					<circle class={['junction', mark]} r="18" />
					<text class={mark} y="6" text-anchor="middle">{name}</text>
				</g>
			{/each}
			{#each [['waiting', 'Waiting', 34], ['searched', 'Expanded', 152], ['route', 'Route', 288]] as const as [mark, word, x] (mark)}
				<circle class={['junction', mark]} cx={x} cy="228" r="9" />
				<text x={x + 16} y="234">{word}</text>
			{/each}
		{:else}
			<rect class="ground" width="400" height="250" />
			<path class="street" d="M60 60H340M60 190H340M60 60V190M340 60V190" />
			<path class="street jam" d="M60 60H340" />
			<g transform="translate(200,60)">
				<rect class="cost" x="-17" y="-17" width="34" height="34" rx="4" />
				<text class="dark" y="7" text-anchor="middle">4</text>
			</g>
			<path class="found" d="M60 60V190H340V60" />
			{#each [[60, 125], [200, 190], [340, 125]] as [x, y] (x)}
				<g transform={`translate(${x},${y})`}>
					<circle class="free" r="15" /><text y="6" text-anchor="middle">1</text>
				</g>
			{/each}
			<text x="200" y="102" text-anchor="middle">Traffic jam: 4 minutes</text>
			<text x="200" y="232" text-anchor="middle">Clear roads: 3 minutes</text>
			<g transform="translate(62,72) scale(0.62)"><Van /></g>
			{@render pin(340, 60)}
		{/if}
	</svg>
{:else}
	<svg viewBox="0 0 400 150" aria-hidden="true" focusable="false">
		{@render street(108)}
		<g transform={`translate(${scene === 'win' ? 240 : 90},138) scale(1.1)`}><Van /></g>
		{@render pin(340, 122)}
		{@render clock(40, 38, scene === 'lose')}
		{#if scene === 'win'}
			<circle class="done" cx="340" cy="82" r="15" />
			<path class="tick" d="M333 82l5 6 9 -11" />
		{/if}
	</svg>
{/if}

<style>
	.sky {
		fill: var(--sky);
	}
	.block-0 {
		fill: var(--hill-1);
	}
	.block-1 {
		fill: var(--hill-2);
	}
	.block-2 {
		fill: var(--folder-second-back);
	}
	.grass {
		fill: var(--art-leaf);
	}
	.road {
		fill: var(--art-road);
	}
	.lines {
		stroke: var(--art-road-line);
		stroke-dasharray: 18 14;
		stroke-width: 3;
	}
	.pin {
		fill: var(--art-alarm);
		stroke: var(--art-white);
		stroke-width: 2;
	}
	.hole,
	.clock {
		fill: var(--art-white);
	}
	.clock {
		stroke: var(--art-outline);
		stroke-width: 5;
	}
	.clock.late {
		stroke: var(--art-alarm);
	}
	.hand {
		stroke: var(--art-visor);
		stroke-linecap: round;
		stroke-width: 4;
	}
	.hand.late {
		stroke: var(--art-alarm);
	}
	.ground {
		fill: var(--surface-muted);
	}
	.street,
	.found {
		fill: none;
		stroke: var(--line-control);
		stroke-width: 9;
	}
	.found {
		stroke: var(--first-strong);
		stroke-linejoin: round;
	}
	/* Over the grey road, so that its gaps show the ground */
	.jam {
		stroke: var(--art-alarm);
		stroke-dasharray: 14 8;
	}
	.cost {
		fill: var(--art-white);
		stroke: var(--art-alarm);
		stroke-width: 3;
	}
	.junction,
	.free {
		fill: var(--surface);
		stroke: var(--edge);
		stroke-width: 2.5;
	}
	/* The same signs as on the map of the game */
	.junction.waiting {
		fill: var(--second-tint);
		stroke: var(--second-ink);
		stroke-dasharray: 5 4;
	}
	.junction.searched {
		fill: var(--first-tint);
		stroke: var(--first-ink);
	}
	.junction.route {
		fill: var(--first-strong);
		stroke: var(--first-strong);
	}
	text {
		fill: var(--ink);
		font-size: 17px;
		font-weight: 700;
	}
	text.route {
		fill: var(--on-strong);
	}
	.dark {
		fill: var(--art-outline);
	}
	.done {
		fill: var(--correct-strong);
		stroke: var(--art-white);
		stroke-width: 2;
	}
	.tick {
		fill: none;
		stroke: var(--on-strong);
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-width: 4;
	}
</style>
