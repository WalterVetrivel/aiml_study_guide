<script lang="ts">
	/**
	 * Home page illustration: a search tree (the AI half of the course) feeding a
	 * classifier with a decision boundary (the ML half). Decorative only.
	 */
	const tree = {
		nodes: [
			{ x: 80, y: 44, on: true },
			{ x: 40, y: 124, on: true },
			{ x: 120, y: 124, on: false },
			{ x: 20, y: 204, on: false },
			{ x: 60, y: 204, on: true },
			{ x: 100, y: 204, on: false },
			{ x: 140, y: 204, on: false }
		],
		edges: [
			[0, 1, true],
			[0, 2, false],
			[1, 3, false],
			[1, 4, true],
			[2, 5, false],
			[2, 6, false]
		] as [number, number, boolean][]
	};
	const circles = [
		[214, 188],
		[236, 214],
		[226, 160],
		[252, 186],
		[206, 222],
		[262, 226],
		[244, 146]
	];
	const squares = [
		[300, 70],
		[324, 96],
		[292, 112],
		[334, 128],
		[312, 58],
		[284, 84],
		[330, 172]
	];
</script>

<svg class="art" viewBox="0 0 380 280" aria-hidden="true" focusable="false">
	<!-- Search tree -->
	{#each tree.edges as [a, b, on] (`${a}-${b}`)}
		<line
			class="edge"
			class:on
			x1={tree.nodes[a].x}
			y1={tree.nodes[a].y}
			x2={tree.nodes[b].x}
			y2={tree.nodes[b].y}
		/>
	{/each}
	{#each tree.nodes as n, i (i)}
		<circle class="node" class:on={n.on} cx={n.x} cy={n.y} r="16" />
	{/each}
	<rect class="goal" x="48" y="236" width="24" height="24" />

	<!-- Arrow from search to learning -->
	<path class="arrow" d="M150 150 H178" />
	<path class="head" d="M176 140 L192 150 L176 160 Z" />

	<!-- Classifier panel -->
	<rect class="panel" x="196" y="28" width="168" height="224" />
	<line class="boundary" x1="232" y1="36" x2="340" y2="246" />
	{#each circles as [x, y], i (i)}
		<circle class="dot a" cx={x} cy={y} r="8" />
	{/each}
	{#each squares as [x, y], i (i)}
		<rect class="dot b" x={x - 7} y={y - 7} width="14" height="14" />
	{/each}
</svg>

<style>
	.art {
		display: block;
		width: 100%;
		max-width: 380px;
		height: auto;
	}

	.edge {
		stroke: var(--ink);
		stroke-width: 3;
	}

	.edge.on {
		stroke-width: 6;
	}

	.node {
		fill: var(--surface);
		stroke: var(--ink);
		stroke-width: 3;
	}

	.node.on {
		fill: var(--unit-1);
	}

	.goal {
		fill: var(--unit-4);
		stroke: var(--ink);
		stroke-width: 3;
	}

	.arrow {
		stroke: var(--ink);
		stroke-width: 6;
	}

	.head {
		fill: var(--ink);
	}

	.panel {
		fill: var(--surface);
		stroke: var(--ink);
		stroke-width: 4;
	}

	.boundary {
		stroke: var(--ink);
		stroke-width: 4;
		stroke-dasharray: 10 6;
	}

	.dot {
		stroke: var(--ink);
		stroke-width: 2.5;
	}

	.dot.a {
		fill: var(--unit-3);
	}

	.dot.b {
		fill: var(--unit-2);
	}
</style>
