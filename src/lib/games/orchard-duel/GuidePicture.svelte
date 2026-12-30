<script lang="ts">
	/** The pictures of the How to play guide */
	import Mango from '../art/Mango.svelte';
	import Orchard from '../art/Orchard.svelte';
	import Robot from '../art/Robot.svelte';
	import StickFigure from '../art/StickFigure.svelte';
	import { grow } from './rules';

	let { scene }: { scene: number | 'win' | 'lose' } = $props();

	/** The student takes B, and the robot leaves 5 */
	const turns = grow([
		[2, 8],
		[5, 9],
		[1, 10]
	]);
	const seen = { A1: 2, A2: 8, B1: 5, B2: 9, C1: 1, C2: 10 };
	/** A is worth 5, and the first end of B is 3. So B cannot be better. */
	const search = grow([
		[5, 8, 9],
		[3, 7, 6]
	]);
	const found = { trunk: 5, A: 5, A1: 5, A2: 8, A3: 9, B: 3, B1: 3 };
	/** Of the 8 mangoes at the end */
	const mine = $derived(scene === 'win' ? 6 : 2);
</script>

{#if scene === 1}
	<div aria-hidden="true">
		<Orchard tree={turns} values={seen} path={['B', 'B1']} label="" />
	</div>
{:else if scene === 2}
	<div aria-hidden="true">
		<Orchard tree={search} values={found} cut={['B2', 'B3']} at="B" label="" robot="thinking" />
	</div>
{:else if scene === 0}
	<svg viewBox="0 0 400 250" aria-hidden="true" focusable="false">
		<rect class="sky" width="400" height="250" />
		<path class="hill" d="M0 176Q110 126 220 164T400 146V250H0z" />
		<rect class="grass" y="212" width="400" height="38" />
		<g transform="translate(82,232) scale(1.55)"><StickFigure pose="wave" /></g>
		<g transform="translate(316,208) scale(1.5)"><Robot facing="left" /></g>
		<g transform="translate(200,86) scale(2.6)"><Mango /></g>
		<text class="number" x="200" y="100" text-anchor="middle">6</text>
		<text x="82" y="34" text-anchor="middle">You get 6</text>
		<text x="316" y="34" text-anchor="middle">Robot gets 4</text>
	</svg>
{:else}
	<svg viewBox="0 0 400 150" aria-hidden="true" focusable="false">
		<rect class="sky" width="400" height="150" />
		<rect class="grass" y="118" width="400" height="32" />
		<g transform="translate(48,140) scale(1.05)">
			<StickFigure pose={scene === 'win' ? 'cheer' : 'shrug'} />
		</g>
		<g transform="translate(350,122)">
			<Robot mood={scene === 'win' ? 'flat' : 'happy'} facing="left" />
		</g>
		{#each { length: mine }, i (i)}
			<g transform={`translate(${104 + (i % 3) * 32},${106 - Math.floor(i / 3) * 34}) scale(0.8)`}>
				<Mango />
			</g>
		{/each}
		{#each { length: 8 - mine }, i (i)}
			<g transform={`translate(${290 - (i % 3) * 32},${106 - Math.floor(i / 3) * 34}) scale(0.8)`}>
				<Mango />
			</g>
		{/each}
	</svg>
{/if}

<style>
	.sky {
		fill: var(--sky);
	}
	.hill {
		fill: var(--hill-1);
	}
	.grass {
		fill: var(--art-leaf);
	}
	text {
		fill: var(--ink);
		font-size: 19px;
		font-weight: 700;
	}
	.number {
		fill: var(--art-outline);
		font-size: 42px;
	}
</style>
