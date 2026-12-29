<script lang="ts">
	/** The map app: every junction and road of the town, flat, with the search drawn on it */
	import type { Mark } from './scene';
	import { place, type Town } from './town';

	interface Props {
		town: Town;
		van: string;
		/** Where the parcel goes. It is the goal of the town if this is left out. */
		goal?: string;
		marks?: Partial<Record<string, Mark>>;
		/** Broken signs, with the minutes that each one adds */
		signs?: Partial<Record<string, number>>;
		label: string;
	}

	let { town, van, goal = town.goal, marks = {}, signs = {}, label }: Props = $props();
	const GAP = 62;
	const xy = (name: string) => place(town, name).map((n) => n * GAP + 30);
	const [vx, vy] = $derived(xy(van));
	const [gx, gy] = $derived(xy(goal));
</script>

<svg
	viewBox={`0 -18 ${(town.cols - 1) * GAP + 60} ${(town.rows - 1) * GAP + 78}`}
	role="img"
	aria-label={label}
>
	{#each town.blocks as row, r (r)}
		{#each row as kind, c (c)}
			<rect
				class={kind}
				x={c * GAP + 39}
				y={r * GAP + 39}
				width={GAP - 18}
				height={GAP - 18}
				rx="4"
			/>
		{/each}
	{/each}
	{#each town.roads as { from, to, cost } (from + to)}
		{@const [x1, y1] = xy(from)}
		{@const [x2, y2] = xy(to)}
		<path class={['road', cost > 1 && 'jam']} d={`M${x1} ${y1}L${x2} ${y2}`} />
		{#if cost > 1}
			<g transform={`translate(${(x1 + x2) / 2},${(y1 + y2) / 2})`}>
				<rect class="cost" x="-9" y="-9" width="18" height="18" rx="4" /><text dy="4.500">
					{cost}
				</text>
			</g>
		{/if}
	{/each}
	{#each town.junctions as name (name)}
		{@const [x, y] = xy(name)}
		<g transform={`translate(${x},${y})`}>
			<circle class={['junction', marks[name]]} r="12.500" /><text class={marks[name]} dy="4.500">
				{name}
			</text>
		</g>
	{/each}
	{#each Object.entries(signs) as [name, extra] (name)}
		{@const [x, y] = xy(name)}
		<g
			transform={`translate(${x + (place(town, name)[0] === town.cols - 1 ? -21 : 21)},${y + 19})`}
		>
			<rect class="sign" x="-12" y="-9" width="24" height="18" rx="3" /><text dy="4.500">
				+{extra}
			</text>
		</g>
	{/each}
	<path
		class="pin"
		transform={`translate(${gx},${gy - 9})`}
		d="M0 0q-11 -13 -11 -20a11 11 0 0 1 22 0q0 7 -11 20z"
	/>
	<circle class="hole" cx={gx} cy={gy - 29} r="4" />
	<g transform={`translate(${vx},${vy - 17})`}>
		<rect class="van" x="-13" y="-9" width="17" height="14" rx="2" /><path
			class="cab"
			d="M5 -5h6l4 5v5H5z"
		/><circle class="tyre" cx="-7" cy="6" r="3.500" /><circle
			class="tyre"
			cx="9"
			cy="6"
			r="3.500"
		/>
	</g>
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		height: auto;
		border-radius: var(--radius);
		background: var(--surface-muted);
	}
	.homes,
	.offices,
	.shops {
		fill: var(--line);
	}
	.park {
		fill: var(--map-green-tint);
	}
	.lake {
		fill: var(--map-blue-tint);
	}
	.road {
		stroke: var(--edge);
		stroke-width: 6;
	}
	.jam {
		stroke: var(--art-alarm);
		stroke-dasharray: 8 4;
	}
	.cost {
		fill: var(--art-white);
		stroke: var(--art-alarm);
		stroke-width: 1.5;
	}
	text {
		fill: var(--ink);
		font-size: 13px;
		font-weight: 700;
		text-anchor: middle;
	}
	.sign {
		fill: var(--art-lamp);
		stroke: var(--art-outline);
		stroke-width: 1.5;
	}
	:is(.cost, .sign) + text {
		fill: var(--art-outline);
	}
	.junction {
		fill: var(--surface);
		stroke: var(--edge);
		stroke-width: 2;
	}
	/* The states of every diagram on the site, see README */
	.junction.waiting {
		fill: var(--second-tint);
		stroke: var(--second-ink);
		stroke-dasharray: 4 3;
	}
	.junction.searched {
		fill: var(--first-tint);
		stroke: var(--first-ink);
	}
	.junction:is(.route, .goal) {
		fill: var(--first-strong);
		stroke: var(--first-strong);
	}
	text:is(.route, .goal) {
		fill: var(--on-strong);
	}
	.pin {
		fill: var(--art-alarm);
		stroke: var(--surface);
		stroke-width: 1.5;
	}
	.hole,
	.van {
		fill: var(--art-white);
	}
	.van {
		stroke: var(--art-outline);
	}
	.cab {
		fill: var(--first-strong);
		stroke: var(--art-outline);
	}
	.tyre {
		fill: var(--art-visor);
	}
</style>
