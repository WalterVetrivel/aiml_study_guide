<script lang="ts">
	/**
	 * Home page illustration: a search tree growing in a paper-cut landscape, with
	 * the path from the start S to the goal G in blue. Decorative only.
	 */
	const nodes = [
		{ x: 850, y: 318, name: 'S', on: true },
		{ x: 760, y: 232, name: 'A', on: false },
		{ x: 945, y: 226, name: 'B', on: true },
		{ x: 700, y: 140, name: 'C', on: false },
		{ x: 806, y: 128, name: 'D', on: false },
		{ x: 900, y: 120, name: 'G', on: true },
		{ x: 1010, y: 134, name: 'H', on: false }
	];
	const branches = [
		[0, 1],
		[0, 2],
		[1, 3],
		[1, 4],
		[2, 5],
		[2, 6]
	].map(([from, to]) => {
		const [a, b] = [nodes[from], nodes[to]];
		const bend = Math.round(a.x * 0.35 + b.x * 0.65);
		return { d: `M${a.x} ${a.y}Q${bend} ${a.y - 22} ${b.x} ${b.y}`, thick: from === 0 };
	});
</script>

<svg
	class="art"
	viewBox="0 0 1100 440"
	preserveAspectRatio="xMaxYMax slice"
	aria-hidden="true"
	focusable="false"
>
	<circle class="cut sun" cx="610" cy="96" r="46" />
	<path
		class="cut hill-1"
		d="M0 250C120 190 210 170 330 215S560 120 700 190 930 150 1100 205V440H0z"
	/>
	<path
		class="cut hill-2"
		d="M0 300C160 250 300 300 440 272S700 230 830 285 1010 240 1100 262V440H0z"
	/>
	<path class="cut hill-3" d="M0 362C200 300 380 372 560 340S880 320 1100 338V440H0z" />
	<g class="cut bark">
		<path class="trunk" d="M850 420V318" />
		{#each branches as b (b.d)}<path class:thick={b.thick} d={b.d} />{/each}
	</g>
	{#each nodes as n (n.name)}
		<g class="cut node" class:on={n.on}>
			<circle cx={n.x} cy={n.y} r="31" />
			<circle class="ring" cx={n.x} cy={n.y} r="26" />
			<text x={n.x} y={n.y + 9} text-anchor="middle">{n.name}</text>
		</g>
	{/each}
	<path class="cut hill-4" d="M0 418C230 372 470 420 690 398S960 384 1100 402V440H0z" />
</svg>

<style>
	.art {
		display: block;
		width: 100%;
		height: 100%;
	}

	/* Each layer of paper casts a small shadow on the one behind it */
	.cut {
		filter: drop-shadow(0 -2px 6px var(--shadow-paper));
	}

	.sun {
		fill: var(--sun);
	}

	.hill-1 {
		fill: var(--hill-1);
	}

	.hill-2 {
		fill: var(--hill-2);
	}

	.hill-3 {
		fill: var(--hill-3);
	}

	.hill-4 {
		fill: var(--hill-4);
	}

	.bark {
		fill: none;
		stroke: var(--bark);
		stroke-width: 8;
		stroke-linecap: round;
	}

	.bark .thick {
		stroke-width: 13;
	}

	.bark .trunk {
		stroke-width: 24;
	}

	.node circle {
		fill: var(--surface);
	}

	.node .ring {
		fill: none;
		stroke: var(--green-ink);
		stroke-width: 2;
	}

	.node text {
		font-size: 25px;
		font-weight: 700;
	}

	.node.on circle:not(.ring) {
		fill: var(--blue-strong);
	}

	.node.on .ring {
		stroke: var(--blue-tint);
	}

	.node.on text {
		fill: var(--on-strong);
	}
</style>
