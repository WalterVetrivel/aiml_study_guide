<script lang="ts">
	/** The pictures of the How to play guide */
	import Beast from '../art/Beast.svelte';
	import StickFigure from '../art/StickFigure.svelte';
	import type { BeastMood } from '../types';

	let { scene }: { scene: number | 'win' | 'lose' } = $props();

	/** A class in a column and a row of the small timetable. It can have a clash. */
	interface Card {
		at: [number, number];
		id: string;
		teacher: string;
		batch: 'A' | 'B' | 'C';
		bad?: boolean;
	}
	const ai: Card = { at: [0, 0], id: 'AI', teacher: 'Arun', batch: 'B' };
	const os: Card = { at: [0, 1], id: 'OS', teacher: 'Arun', batch: 'A' };
	const ml: Card = { at: [1, 0], id: 'ML', teacher: 'Ravi', batch: 'C' };

	/** The cards, the crosses and the mood of each step */
	const steps: { cards: Card[]; crosses?: [number, number][]; mood: BeastMood }[] = [
		{ cards: [ai], mood: 'grumpy' },
		{
			cards: [
				{ ...ai, bad: true },
				{ ...os, bad: true }
			],
			mood: 'angry'
		},
		{ cards: [ai, ml], crosses: [[0, 1]], mood: 'grumpy' },
		{ cards: [{ ...ai, bad: true }, { ...os, bad: true }, ml], mood: 'angry' }
	];
	const step = $derived(typeof scene === 'number' ? steps[scene] : undefined);
</script>

{#snippet card({ id, teacher, batch, bad }: Omit<Card, 'at'>, left?: number)}
	<rect class={batch} width="84" height="50" rx="4" />
	<text x="9" y="21">{id}</text>
	<rect class={`chip ${batch}`} x="36" y="6" width="19" height="19" rx="3" />
	<text class="letter" x="45.5" y="21" text-anchor="middle">{batch}</text>
	<text class="who" x="9" y="41">{teacher}</text>
	{#if left}<text x="76" y="21" text-anchor="end">{left}</text>{/if}
	{#if bad}
		<circle class="mark" cx="78" cy="6" r="11" />
		<text class="bang" x="78" y="12" text-anchor="middle">!</text>
	{/if}
{/snippet}

{#if step}
	<svg viewBox="0 0 400 250" aria-hidden="true" focusable="false">
		<rect class="sky" width="400" height="250" />
		<rect class="floor" y="222" width="400" height="28" />
		<path class="body" d="M118 226v12h44v-12zM330 226v12h44v-12z" />
		<g transform="translate(246,84) scale(0.95)"><Beast mood={step.mood} /></g>
		<rect class="body" x="92" y="78" width="302" height="152" rx="8" />
		{#each [9, 10, 11] as time, x (time)}
			<text class="on" x={168 + x * 89} y="100" text-anchor="middle">{time} am</text>
		{/each}
		{#each ['R1', 'R2'] as room, y (room)}
			<text class="on" x="109" y={139 + y * 57} text-anchor="middle">{room}</text>
			{#each [0, 1, 2] as x (x)}
				<rect class="empty" x={126 + x * 89} y={110 + y * 57} width="84" height="50" rx="4" />
			{/each}
		{/each}
		{#each step.crosses ?? [] as [x, y] (`${x}${y}`)}
			<path class="cross" d={`M${160 + x * 89} ${127 + y * 57}l16 16m0 -16l-16 16`} />
		{/each}
		{#each step.cards as one (one.id)}
			<g transform={`translate(${126 + one.at[0] * 89},${110 + one.at[1] * 57})`}>
				{@render card(one)}
			</g>
		{/each}
		{#if scene === 0 || scene === 2}
			<g transform="translate(4,60)">{@render card(os, scene === 2 ? 3 : undefined)}</g>
		{:else if scene === 3}
			<path class="arrow" d="M222 192H290m-12 -11l13 11l-13 11" />
		{/if}
		<g transform="translate(46,238) scale(1.15)">
			<StickFigure pose={scene === 1 ? 'shrug' : scene === 3 ? 'think' : 'wave'} />
		</g>
	</svg>
{:else}
	<svg viewBox="0 0 400 150" aria-hidden="true" focusable="false">
		<rect class="sky" width="400" height="150" />
		<rect class="floor" y="122" width="400" height="28" />
		<g transform="translate(62,140) scale(1.15)">
			<StickFigure pose={scene === 'win' ? 'cheer' : 'shrug'} />
		</g>
		<path class="body" d="M154 134v10h40v-10zM304 134v10h40v-10z" />
		<g transform="translate(249,88) scale(0.9)">
			<Beast mood={scene === 'win' ? 'happy' : 'angry'} />
		</g>
		<rect class="body" x="132" y="84" width="234" height="54" rx="8" />
		{#each ['A', 'B', 'C', 'B'] as batch, i (i)}
			{#if scene === 'win' || i < 2}
				<rect class={batch} x={140 + i * 55} y="94" width="52" height="34" rx="4" />
				<path class="line" d={`M${149 + i * 55} 106h18m-18 11h30`} />
			{:else}
				<rect class="empty" x={140 + i * 55} y="94" width="52" height="34" rx="4" />
			{/if}
		{/each}
	</svg>
{/if}

<style>
	.sky {
		fill: var(--sky);
	}
	.floor {
		fill: var(--hill-1);
	}
	.body {
		fill: var(--second-strong);
	}
	.empty {
		fill: var(--surface);
	}
	.A {
		fill: var(--first-tint);
	}
	.B {
		fill: var(--second-tint);
	}
	.C {
		fill: var(--correct-tint);
	}
	.chip.A {
		fill: var(--first-strong);
	}
	.chip.B {
		fill: var(--second-strong);
	}
	.chip.C {
		fill: var(--art-leaf-dark);
	}
	text {
		fill: var(--ink);
		font-size: 17px;
		font-weight: 700;
	}
	.who {
		font-weight: 400;
	}
	.on,
	.letter {
		fill: var(--on-strong);
	}
	.letter {
		font-size: 15px;
	}
	.mark {
		fill: var(--incorrect);
	}
	.bang {
		fill: var(--surface);
	}
	.cross,
	.arrow,
	.line {
		fill: none;
		stroke: var(--ink-muted);
		stroke-linecap: round;
		stroke-width: 3;
	}
	.arrow {
		stroke: var(--ink);
		stroke-width: 5;
		stroke-linejoin: round;
	}
</style>
