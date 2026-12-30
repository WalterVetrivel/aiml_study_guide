<script lang="ts">
	/**
	 * A mango tree that is a game tree, 400 by 250. The trunk is the student's move. A triangle
	 * that points up is the student (MAX), and one that points down is the robot (MIN).
	 */
	import type { GameNode } from '#lib/engines/games/gameTree';
	import type { Pose, RobotMood } from '../types';
	import Mango from './Mango.svelte';
	import Robot from './Robot.svelte';
	import StickFigure from './StickFigure.svelte';

	interface Props {
		tree: GameNode;
		/** Numbers that can be seen: mangoes at the ends, and the best number at a branch */
		values: Record<string, number>;
		/** The moves so far, from the trunk */
		path?: string[];
		cut?: string[];
		/** The branch where somebody has to decide, and what comes next there */
		at?: string;
		next?: string;
		/** An estimate of each big branch */
		guesses?: Record<string, number>;
		/** The tree in words */
		label: string;
		student?: Pose;
		robot?: RobotMood;
		/** The branches that can be tapped. There are buttons for them too. */
		choices?: string[];
		onpick?: (id: string) => void;
	}

	let {
		tree,
		values,
		path = [],
		cut = [],
		at,
		next,
		guesses,
		label,
		student = 'stand',
		robot = 'ready',
		choices = [],
		onpick
	}: Props = $props();

	interface Place {
		node: GameNode;
		x: number;
		y: number;
		mine: boolean;
		from?: { x: number; y: number };
	}

	const [TOP, BOTTOM] = [36, 200];
	const places = $derived.by(() => {
		const list: Place[] = [];
		const ends = (node: GameNode): number =>
			node.children ? node.children.reduce((sum, child) => sum + ends(child), 0) : 1;
		const height = (node: GameNode): number => (node.children ? 1 + height(node.children[0]) : 0);
		const parents = (node: GameNode): number =>
			node.children?.[0].children
				? node.children.reduce((sum, child) => sum + parents(child), 0)
				: 1;
		// A little space between the ends of two branches
		const gap = 0.35;
		const unit = 388 / (ends(tree) + gap * (parents(tree) - 1));
		const rise = (BOTTOM - TOP) / height(tree);
		let x = 6;
		const put = (node: GameNode, depth: number): Place => {
			const place: Place = { node, x: 0, y: BOTTOM - depth * rise, mine: depth % 2 === 0 };
			if (node.children) {
				const kids = node.children.map((child) => put(child, depth + 1));
				place.x = (kids[0].x + kids.at(-1)!.x) / 2;
				for (const kid of kids) kid.from = place;
				if (!node.children[0].children) x += gap * unit;
			} else {
				place.x = x + unit / 2;
				x += unit;
			}
			list.push(place);
			return place;
		};
		put(tree, 0);
		return list;
	});
	const branch = ({ x, y, from }: Place) =>
		from && `M${from.x} ${from.y}C${from.x} ${(from.y + y) / 2} ${x} ${(from.y + y) / 2} ${x} ${y}`;
</script>

<svg viewBox="0 0 400 250" role="img" aria-label={label}>
	<rect class="sky" width="400" height="250" />
	<path class="hill" d="M0 190Q110 140 220 178T400 160V250H0z" />
	<g class="leaves">
		<ellipse cx="110" cy="72" rx="116" ry="62" /><ellipse cx="290" cy="72" rx="116" ry="62" />
		<ellipse cx="200" cy="100" rx="130" ry="66" />
	</g>
	<rect class="grass" y="226" width="400" height="24" />
	<path class="trunk" d="M188 200Q192 226 180 238H220Q208 226 212 200z" />

	{#each places.filter(({ from }) => from) as place (place.node.id)}
		<path
			class={[
				'branch',
				{
					end: !place.node.children,
					cut: cut.includes(place.node.id),
					taken: path.includes(place.node.id)
				}
			]}
			d={branch(place)}
		/>
	{/each}

	<g transform="translate(42,240) scale(0.6)"><StickFigure pose={student} /></g>
	<g transform="translate(356,232) scale(0.62)"><Robot mood={robot} facing="left" /></g>

	<!-- Which triangle belongs to whom -->
	<path class="max" d="M76 205L89 226H63z" /><path class="min" d="M306 226L319 205H293z" />

	{#each places as { node, x, y, mine } (node.id)}
		{@const value = values[node.id]}
		{@const open = choices.includes(node.id)}
		<!-- The buttons under the picture do the same for the keyboard and for screen readers -->
		<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
		<g
			transform={`translate(${x},${y})`}
			class={['node', { cut: cut.includes(node.id), open }]}
			onclick={open ? () => onpick?.(node.id) : undefined}
		>
			{#if at === node.id || next === node.id}
				<circle class={['ring', { next: next === node.id }]} r={node.children ? 27 : 23} />
			{/if}
			{#if !node.children}
				{#if value === undefined}
					<g class="bud">
						<path d="M0 -17Q17 -6 0 17Q-17 -6 0 -17z" />
						<text y="6" text-anchor="middle">?</text>
					</g>
				{:else}
					<Mango />
					<text class="mangoes" y="7" text-anchor="middle">{value}</text>
				{/if}
			{:else}
				<path class={mine ? 'max' : 'min'} d={mine ? 'M0 -23L25 16H-25z' : 'M0 23L25 -16H-25z'} />
				{#if value !== undefined}
					<text class="best" y={mine ? 12 : 3} text-anchor="middle">{value}</text>
				{/if}
				{#if node.id !== 'trunk'}
					<text class="name" x="-22" y={mine ? -8 : 17} text-anchor="middle">{node.id}</text>
				{/if}
				{#if guesses?.[node.id] !== undefined && value === undefined}
					<text class="best" y="3" text-anchor="middle">~{guesses[node.id]}</text>
				{/if}
			{/if}
		</g>
	{/each}
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		height: auto;
		border-radius: var(--radius);
	}
	.sky {
		fill: var(--sky);
	}
	.hill {
		fill: var(--hill-1);
	}
	.grass {
		fill: var(--art-leaf);
	}
	.leaves {
		fill: var(--art-leaf);
		opacity: 0.22;
	}
	.trunk {
		fill: var(--art-wood-dark);
	}
	.branch {
		fill: none;
		stroke: var(--art-wood-dark);
		stroke-linecap: round;
		stroke-width: 9;
	}
	.branch.end {
		stroke-width: 5;
	}
	.branch.taken {
		stroke: var(--first-strong);
	}
	.branch.cut {
		stroke: var(--edge);
		stroke-dasharray: 2 9;
		stroke-width: 3;
	}
	.node.cut {
		opacity: 0.35;
	}
	.open {
		cursor: pointer;
	}
	.max {
		fill: var(--first-strong);
	}
	.min {
		fill: var(--second-strong);
	}
	.max,
	.min {
		stroke: var(--surface);
		stroke-linejoin: round;
		stroke-width: 3;
	}
	.ring {
		fill: var(--surface);
		stroke: var(--ink);
		stroke-width: 2.5;
	}
	.ring.next {
		fill: var(--art-white);
		stroke-dasharray: 5 4;
	}
	.bud path {
		fill: var(--art-leaf-dark);
	}
	text {
		font-family: var(--font-sans);
		font-size: 17px;
		font-weight: 700;
	}
	.bud text {
		fill: var(--art-white);
		font-size: 15px;
	}
	.mangoes {
		fill: var(--art-outline);
	}
	.best {
		fill: var(--on-strong);
	}
	.name {
		fill: var(--ink);
		stroke: var(--sky);
		stroke-linejoin: round;
		stroke-width: 5;
		paint-order: stroke;
	}

	@media (prefers-reduced-motion: no-preference) {
		:global([data-motion='full']) .node.cut {
			animation: fall var(--dur-play) var(--ease);
		}
		:global([data-motion='full']) .ring.next {
			animation: breathe 900ms ease-in-out infinite alternate;
		}
	}

	@keyframes fall {
		from {
			opacity: 1;
		}
	}
	@keyframes breathe {
		to {
			transform: scale(1.1);
		}
	}
</style>
