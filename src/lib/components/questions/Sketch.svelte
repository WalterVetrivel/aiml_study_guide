<script lang="ts">
	/** A small diagram for a sample answer, simple enough to copy by hand */
	import type { Point, SketchBox, SketchData } from './sketch';

	let {
		width,
		height,
		label,
		boxes = [],
		links = [],
		curves = [],
		marks = [],
		texts = []
	}: SketchData = $props();

	const uid = $props.id();
	const LINE = 17;

	const size = (box: SketchBox) => ({ w: box.w ?? 84, h: box.h ?? 34 });
	const centre = (end: string | Point): Point => {
		if (typeof end !== 'string') return end;
		const box = boxes.find((b) => b.id === end);
		if (!box) throw new Error(`The sketch "${label}" has no box ${end}`);
		return [box.x, box.y];
	};

	/** Where a link from the centre of a box towards a point leaves the box */
	function edge(end: string | Point, towards: Point): Point {
		const box = boxes.find((b) => b.id === end);
		const [x, y] = centre(end);
		if (!box) return [x, y];
		const { w, h } = size(box);
		const dx = towards[0] - x;
		const dy = towards[1] - y;
		if (box.shape === 'down' && dy > 0) return [x, y + h / 2];
		const scale =
			box.shape === 'oval'
				? 1 / Math.hypot(dx / (w / 2), dy / (h / 2))
				: 1 / Math.max(Math.abs(dx) / (w / 2), Math.abs(dy) / (h / 2));
		return [x + dx * scale, y + dy * scale];
	}

	const drawn = $derived(
		links.map((link) => {
			const a = edge(link.from, centre(link.to));
			const b = edge(link.to, centre(link.from));
			const [sx, sy] = link.shift ?? [0, -6];
			return { ...link, a, b, at: [(a[0] + b[0]) / 2 + sx, (a[1] + b[1]) / 2 + sy] };
		})
	);
	const path = (points: Point[]) =>
		points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
</script>

<figure>
	<svg {width} {height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label}>
		<defs>
			{#each ['plain', 'removed'] as look (look)}
				<marker
					id={`${uid}-${look}`}
					class={look}
					viewBox="0 0 10 10"
					refX="9"
					refY="5"
					markerUnits="userSpaceOnUse"
					markerWidth="10"
					markerHeight="10"
					orient="auto-start-reverse"
				>
					<path d="M0,0 L10,5 L0,10 Z" />
				</marker>
			{/each}
		</defs>
		{#each curves as curve, i (i)}
			<path class="curve {curve.look ?? 'first'}" d={path(curve.points)} />
		{/each}
		{#each drawn as { a, b, line, look }, i (i)}
			<line
				class="link {look ?? 'plain'}"
				x1={a[0]}
				y1={a[1]}
				x2={b[0]}
				y2={b[1]}
				marker-end={line ? undefined : `url(#${uid}-${look === 'removed' ? 'removed' : 'plain'})`}
			/>
		{/each}
		{#each boxes as box (box.id)}
			{@const { w, h } = size(box)}
			{@const lines = box.text.split('\n')}
			{@const middle = box.shape === 'up' ? 6 : box.shape === 'down' ? -5 : 0}
			<g class="box {box.look ?? 'plain'}">
				{#if box.shape === 'oval'}
					<ellipse cx={box.x} cy={box.y} rx={w / 2} ry={h / 2} />
				{:else if box.shape === 'up' || box.shape === 'down'}
					{@const s = box.shape === 'up' ? 1 : -1}
					<path d={`M${box.x},${box.y - (s * h) / 2} l${w / 2},${s * h} h${-w} Z`} />
				{:else if box.shape !== 'none'}
					<rect x={box.x - w / 2} y={box.y - h / 2} width={w} height={h} rx="4" />
				{/if}
				{#each lines as text, i (i)}
					<text x={box.x} y={box.y + middle + 5 + (i - (lines.length - 1) / 2) * LINE}>{text}</text>
				{/each}
			</g>
		{/each}
		{#each marks as mark, i (i)}
			{#if mark.ring}<circle class="ring" cx={mark.x} cy={mark.y} r="11" />{/if}
			{#if mark.kind === 'circle'}
				<circle class="mark circle" cx={mark.x} cy={mark.y} r="5.5" />
			{:else if mark.kind === 'square'}
				<rect class="mark square" x={mark.x - 5} y={mark.y - 5} width="10" height="10" />
			{:else}
				<path
					class="mark {mark.kind}"
					d={mark.kind === 'new' ? 'M0,-8 L8,0 L0,8 L-8,0 Z' : 'M-6,-6 L6,6 M-6,6 L6,-6'}
					transform={`translate(${mark.x},${mark.y})`}
				/>
			{/if}
		{/each}
		{#each drawn as { text, at }, i (i)}
			{#if text}<text class="halo" x={at[0]} y={at[1]}>{text}</text>{/if}
		{/each}
		{#each texts as { x, y, text, anchor, bold }, i (i)}
			<text class="halo {anchor ?? 'middle'}" class:bold {x} {y}>{text}</text>
		{/each}
	</svg>
</figure>

<style>
	figure {
		padding: var(--space-3) 0;
	}

	svg {
		display: block;
		height: auto;
		font-family: var(--font-sans);
		font-size: 14px;
	}

	text {
		text-anchor: middle;
	}

	.start {
		text-anchor: start;
	}

	.end {
		text-anchor: end;
	}

	.bold {
		font-weight: 700;
	}

	.halo {
		paint-order: stroke;
		stroke: var(--surface);
		stroke-width: 4px;
		stroke-linejoin: round;
	}

	marker path {
		fill: var(--ink);
	}

	marker.removed path {
		fill: var(--incorrect);
	}

	.link {
		stroke: var(--ink);
		stroke-width: 1.5;
	}

	.link.dashed {
		stroke-dasharray: 5 4;
	}

	.link.strong {
		stroke-width: 3;
	}

	.link.removed {
		stroke: var(--incorrect);
		stroke-dasharray: 5 4;
	}

	.box ellipse,
	.box rect,
	.box path {
		fill: var(--surface);
		stroke: var(--ink);
		stroke-width: 1.5;
	}

	.first ellipse,
	.first rect,
	.first path {
		fill: var(--first-tint);
	}

	.second ellipse,
	.second rect,
	.second path {
		fill: var(--second-tint);
	}

	.removed ellipse,
	.removed rect,
	.removed path {
		fill: var(--incorrect-tint);
		stroke: var(--incorrect);
		stroke-dasharray: 5 4;
	}

	.curve {
		fill: none;
		stroke: var(--ink);
		stroke-width: 1.5;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.curve.first {
		stroke: var(--first-ink);
		stroke-width: 2.5;
	}

	.curve.second {
		stroke: var(--second-ink);
		stroke-width: 2.5;
	}

	.curve.dashed {
		stroke-dasharray: 5 4;
	}

	.mark {
		stroke: var(--surface);
		stroke-width: 1;
	}

	.mark.circle {
		fill: var(--first-ink);
	}

	.mark.square {
		fill: var(--second-ink);
	}

	.mark.new {
		fill: var(--note);
		stroke: var(--ink);
		stroke-width: 2;
	}

	.mark.cross {
		fill: none;
		stroke: var(--ink);
		stroke-width: 3;
		stroke-linecap: round;
	}

	.ring {
		fill: none;
		stroke: var(--ink);
		stroke-width: 1.5;
	}
</style>
