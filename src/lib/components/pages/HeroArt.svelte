<script lang="ts">
	/**
	 * Home page illustration: a search tree growing in a paper-cut landscape, with
	 * the path from the start S to the goal G in the second colour. The tree grows when the page opens, and the layers move a
	 * little with the pointer. Decorative only.
	 */
	import type { Attachment } from 'svelte/attachments';
	import { settings } from '#lib/stores/settings.svelte';
	import { hills } from './hills';

	/** The hills are drawn lower and the tree smaller, so the wide, short picture shows all of it */
	const low = 'translate(0 176) scale(1 .6)';

	const nodes = [
		{ x: 850, y: 318, name: 'S', on: true },
		{ x: 760, y: 232, name: 'A', on: false },
		{ x: 945, y: 226, name: 'B', on: true },
		{ x: 700, y: 140, name: 'C', on: false },
		{ x: 806, y: 128, name: 'D', on: false },
		{ x: 900, y: 120, name: 'G', on: true },
		{ x: 1010, y: 134, name: 'H', on: false }
	];
	/** Near layers move further than far ones, which gives the picture depth */
	const followPointer: Attachment<SVGSVGElement> = (art) => {
		const layers = [...art.querySelectorAll<SVGElement>('[data-depth]')];
		const hero = art.closest<HTMLElement>('.hero');
		if (!hero || settings.reduceMotion || !matchMedia('(hover: hover)').matches) return;
		const shift = (across: number) => {
			for (const layer of layers) {
				layer.style.setProperty('--shift', `${across * Number(layer.dataset.depth)}px`);
			}
		};
		const onmove = (e: PointerEvent) => shift(e.clientX / innerWidth - 0.5);
		const onleave = () => shift(0);
		hero.addEventListener('pointermove', onmove);
		hero.addEventListener('pointerleave', onleave);
		return () => {
			shift(0);
			hero.removeEventListener('pointermove', onmove);
			hero.removeEventListener('pointerleave', onleave);
		};
	};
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
	{@attach followPointer}
>
	<circle class="cut sun" cx="630" cy="268" r="20" />
	{#each hills.slice(0, 3) as d, i (d)}
		<g class="layer" data-depth={-(i + 1) * 5}>
			<path class="cut hill-{i + 1}" transform={low} {d} />
		</g>
	{/each}
	<g class="layer" data-depth="-20">
		<g transform="translate(408 201) scale(.52)">
			<g class="cut bark">
				<path class="trunk" pathLength="1" d="M850 420V318" />
				{#each branches as b (b.d)}<path
						class:thick={b.thick}
						class:late={!b.thick}
						pathLength="1"
						d={b.d}
					/>{/each}
			</g>
			{#each nodes as n, i (n.name)}
				<g class="cut node n{i}" class:on={n.on}>
					<circle cx={n.x} cy={n.y} r="31" />
					<circle class="ring" cx={n.x} cy={n.y} r="26" />
					<text x={n.x} y={n.y + 9} text-anchor="middle">{n.name}</text>
				</g>
			{/each}
		</g>
	</g>
	<g class="layer" data-depth="-28"><path class="cut hill-4" transform={low} d={hills[3]} /></g>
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

	.layer {
		transform: translateX(var(--shift, 0));
		transition: transform var(--dur-play) var(--ease);
	}

	.sun {
		fill: var(--sun);
		animation: sunrise 1200ms var(--ease) backwards;
	}

	/* The tree grows once: the trunk, the branches, then the nodes from the start */
	.bark path {
		stroke-dasharray: 1 1;
		animation: grow 420ms var(--ease) 420ms backwards;
	}

	.bark .trunk {
		animation-delay: 150ms;
	}

	.bark .late {
		animation-delay: 760ms;
	}

	.node {
		transform-box: fill-box;
		transform-origin: center;
		animation: bud 460ms var(--spring) 360ms backwards;
	}

	.n1,
	.n2 {
		animation-delay: 700ms;
	}

	.n3,
	.n4,
	.n5,
	.n6 {
		animation-delay: 1060ms;
	}

	@keyframes sunrise {
		from {
			transform: translateY(90px);
		}
	}

	@keyframes grow {
		from {
			stroke-dashoffset: 1;
		}
	}

	@keyframes bud {
		from {
			transform: scale(0);
		}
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
		stroke: var(--first-ink);
		stroke-width: 2;
	}

	.node text {
		font-size: 25px;
		font-weight: 700;
	}

	.node.on circle:not(.ring) {
		fill: var(--second-strong);
	}

	.node.on .ring {
		stroke: var(--second-tint);
	}

	.node.on text {
		fill: var(--on-strong);
	}
</style>
