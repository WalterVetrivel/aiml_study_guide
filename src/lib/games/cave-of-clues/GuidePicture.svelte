<script lang="ts">
	/** The pictures of the How to play guide */
	import CaveSign from '../art/CaveSign.svelte';
	import Explorer from '../art/Explorer.svelte';
	import type { Sign } from '../types';

	let { scene }: { scene: number | 'win' | 'lose' } = $props();

	/** A room of the picture: its number, its place, and what is in it */
	interface Room {
		n: number;
		x: number;
		y: number;
		lit?: boolean;
		signs?: [Sign, number, number][];
	}
	const small: Room[] = [
		{ n: 1, x: 0, y: 0 },
		{ n: 2, x: 1, y: 0 },
		{ n: 3, x: 2, y: 0 },
		{ n: 4, x: 3, y: 0, signs: [['gem', 52, 56]] },
		{ n: 5, x: 0, y: 1, lit: true },
		{ n: 6, x: 1, y: 1 },
		{ n: 7, x: 2, y: 1, signs: [['pit', 52, 58]] },
		{ n: 8, x: 3, y: 1 }
	];
	const wind: Room[] = [
		{ n: 1, x: 0.5, y: 0, signs: [['maybe', 52, 58]] },
		{ n: 2, x: 1.5, y: 0 },
		{ n: 5, x: 0.5, y: 1, lit: true, signs: [['breeze', 74, 24]] },
		{ n: 6, x: 1.5, y: 1, signs: [['maybe', 52, 58]] }
	];
	const proof: Room[] = [
		{ n: 1, x: 0.5, y: 0, signs: [['board', 52, 56]] },
		{ n: 2, x: 1.5, y: 0 },
		{ n: 5, x: 0.5, y: 1, lit: true, signs: [['breeze', 74, 24]] },
		{ n: 6, x: 1.5, y: 1, signs: [['safe', 52, 56]] }
	];
	const later: Room[] = [
		{ n: 1, x: 0, y: 0.5, signs: [['board', 52, 56]] },
		{
			n: 2,
			x: 1,
			y: 0.5,
			lit: true,
			signs: [
				['note', 24, 66],
				['smell', 76, 60]
			]
		},
		{ n: 3, x: 2, y: 0.5, signs: [['monster', 52, 58]] }
	];
	const rooms = $derived([small, wind, proof, later][typeof scene === 'number' ? scene : 0]);
	const at = $derived(
		[
			[48, 170],
			[98, 170],
			[98, 170],
			[150, 124]
		][typeof scene === 'number' ? scene : 0]
	);
</script>

{#if typeof scene === 'number'}
	<svg viewBox="0 0 400 250" aria-hidden="true" focusable="false">
		<rect class="rock" width="400" height="250" />
		<g transform={scene === 3 ? 'translate(29,14) scale(1.14)' : 'translate(0,25)'}>
			{#each rooms as { n, x, y, lit, signs = [] } (n)}
				<g transform={`translate(${x * 100},${y * 100})`} class={{ lit }}>
					<rect class="floor" x="4" y="4" width="92" height="92" rx="8" />
					<text x="13" y="31">{n}</text>
					{#each signs as [sign, sx, sy] (sign)}
						<g transform={`translate(${sx},${sy})`}><CaveSign {sign} /></g>
					{/each}
				</g>
			{/each}
			<g transform={`translate(${at[0]},${at[1] + 20}) scale(0.62)`}>
				<Explorer pose={scene === 1 ? 'think' : scene === 0 ? 'wave' : 'stand'} />
			</g>
			{#if scene === 1}
				<text class="say" x="325" y="110" text-anchor="middle">P1 ∨ P6</text>
			{:else if scene === 2}
				<text class="say" x="325" y="65" text-anchor="middle">P1</text>
				<text class="say" x="325" y="160" text-anchor="middle">¬P6</text>
			{/if}
		</g>
	</svg>
{:else}
	<svg viewBox="0 0 400 150" aria-hidden="true" focusable="false">
		<rect class="floor" width="400" height="150" />
		<rect class="glow" x="24" y="14" width="352" height="122" rx="8" />
		<g transform="translate(140,124) scale(0.95)">
			<Explorer pose={scene === 'win' ? 'cheer' : 'caught'} />
		</g>
		<g transform="translate(262,84) scale(1.5)">
			<CaveSign sign={scene === 'win' ? 'gem' : 'pit'} />
		</g>
	</svg>
{/if}

<style>
	.rock {
		fill: var(--art-metal-dark);
	}
	.floor {
		fill: var(--art-outline);
	}
	.lit .floor,
	.glow {
		fill: var(--second-tint);
	}
	text {
		fill: var(--art-white);
		font-size: 23px;
		font-weight: 700;
	}
	.lit text {
		fill: var(--ink);
	}
	.say {
		fill: var(--art-outline);
		font-size: 28px;
	}
</style>
