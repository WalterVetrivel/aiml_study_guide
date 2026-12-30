<script lang="ts">
	/** The pictures of the How to play guide */
	import Animal from '../art/Animal.svelte';
	import StickFigure from '../art/StickFigure.svelte';
	import type { AnimalName } from '../types';

	let { scene }: { scene: number | 'win' | 'lose' } = $props();

	const row: [AnimalName, string][] = [
		['rabbit', 'Yes'],
		['cow', 'Yes'],
		['penguin', 'No'],
		['eagle', 'No']
	];
	const leaves: [AnimalName, number][] = [
		['cow', 60],
		['parrot', 200],
		['snake', 340]
	];
</script>

{#snippet card(name: AnimalName, x: number, y: number, says = '', out = false)}
	<g transform={`translate(${x},${y})`} class={{ out }}>
		<rect class="card" x="-42" y="-42" width="84" height="84" rx="8" />
		<g class="animal" transform="scale(0.78)"><Animal {name} /></g>
		{#if says}
			<rect class={['tag', { no: says === 'No' }]} x="4" y="-50" width="46" height="26" rx="6" />
			<text class="on" x="27" y="-31" text-anchor="middle">{says}</text>
		{/if}
	</g>
{/snippet}

{#if typeof scene === 'number'}
	<svg viewBox="0 0 400 250" aria-hidden="true" focusable="false">
		<rect class="back" width="400" height="250" />
		{#if scene === 0}
			<g transform="translate(90,222) scale(1.35)"><StickFigure pose="think" /></g>
			<path
				class="bubble"
				d="M170 40h190q14 0 14 14v130q0 14 -14 14H170q-14 0 -14 -14V150l-24 -6l24 -14V54q0 -14 14 -14z"
			/>
			<text class="huge" x="265" y="172" text-anchor="middle">?</text>
		{:else if scene === 1}
			<rect class="ask" x="110" y="26" width="180" height="46" rx="8" />
			<text class="on big" x="200" y="57" text-anchor="middle">Has fur?</text>
			{#each row as [name, says], i (name)}{@render card(name, 62 + i * 92, 160, says)}{/each}
		{:else if scene === 2}
			{#each row as [name, says], i (name)}
				{@render card(name, 62 + i * 92, 66, '', says === 'No')}
			{/each}
			<rect class="track" x="40" y="156" width="320" height="24" rx="6" />
			<rect class="fill" x="40" y="156" width="160" height="24" rx="6" />
			<path class="arrow" d="M350 200H214M232 188L212 200L232 212" />
			<text x="200" y="140" text-anchor="middle">Entropy: 2 bits → 1 bit</text>
			<text x="280" y="238" text-anchor="middle">gain: 1 bit</text>
		{:else}
			<path class="branch" d="M200 60V96M200 60L60 140M200 60L340 140M200 96V140" />
			<rect class="ask" x="105" y="22" width="190" height="46" rx="8" />
			<text class="on big" x="200" y="53" text-anchor="middle">How many legs?</text>
			{#each leaves as [name, x], i (name)}
				{@render card(name, x, 184)}
				<text x={[104, 216, 296][i]} y={i === 1 ? 122 : 108} text-anchor="middle">
					{[4, 2, 0][i]}
				</text>
			{/each}
		{/if}
	</svg>
{:else}
	<svg viewBox="0 0 400 150" aria-hidden="true" focusable="false">
		<rect class="back" width="400" height="150" />
		{#if scene === 'win'}
			<g transform="translate(110,138) scale(1.05)"><StickFigure pose="cheer" /></g>
			<g transform="translate(250,78) scale(1.25)">{@render card('lion', 0, 0)}</g>
		{:else}
			<g transform="translate(80,138) scale(1.05)"><StickFigure pose="shrug" /></g>
			{@render card('cat', 180, 80)}{@render card('frog', 272, 80)}
			<text class="huge small" x="352" y="102" text-anchor="middle">?</text>
		{/if}
	</svg>
{/if}

<style>
	.back {
		fill: var(--second-tint);
	}
	.card,
	.bubble,
	.track {
		fill: var(--surface);
		stroke: var(--edge);
		stroke-width: 1.5;
	}
	.out .card {
		fill: var(--surface-muted);
		stroke-dasharray: 5 4;
	}
	.out .animal {
		opacity: 0.25;
	}
	.tag,
	.ask,
	.fill {
		fill: var(--first-strong);
	}
	.no {
		fill: var(--second-strong);
	}
	.arrow,
	.branch {
		fill: none;
		stroke: var(--ink);
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-width: 4;
	}
	text {
		fill: var(--ink);
		font-size: 20px;
		font-weight: 700;
	}
	.on {
		fill: var(--on-strong);
		font-size: 17px;
	}
	.big {
		font-size: 22px;
	}
	.huge {
		fill: var(--first-ink);
		font-size: 140px;
	}
	.small {
		font-size: 70px;
	}
</style>
