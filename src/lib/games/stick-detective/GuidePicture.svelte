<script lang="ts">
	/** The pictures of the How to play guide */
	import Samosa from '../art/Samosa.svelte';
	import StickFigure from '../art/StickFigure.svelte';
	import type { Tone } from '../types';

	let { scene }: { scene: number | 'win' | 'lose' } = $props();
	// 6 guilty and 4 innocent students match the clue, and 6 do not
	const crowd = [
		'out',
		'guilty',
		'match',
		'guilty',
		'out',
		'guilty',
		'out',
		'match',
		'match',
		'out',
		'guilty',
		'out',
		'guilty',
		'match',
		'guilty',
		'out'
	] satisfies Tone[];
</script>

{#if typeof scene === 'number'}
	<svg viewBox="0 0 400 250" aria-hidden="true" focusable="false">
		<rect class="wall" width="400" height="250" />
		{#if scene === 0}
			<rect class="floor" y="200" width="400" height="50" />
			<path class="table" d="M150 150H262M168 150V216M244 150V216" />
			<g transform="translate(206,138) scale(0.75)"><Samosa count={0} /></g>
			<g transform="translate(76,226) scale(1.6)"><StickFigure detective pose="step" /></g>
			<g transform="translate(330,226) scale(1.6)">
				<StickFigure pose="shrug" clues={['crumbs']} />
			</g>
		{:else if scene === 1}
			{#each crowd as tone, i (i)}
				<g transform={`translate(${32 + (i % 8) * 48},${88 + Math.floor(i / 8) * 88}) scale(0.72)`}>
					<StickFigure {tone} clues={tone === 'out' ? [] : ['crumbs']} />
				</g>
			{/each}
			<rect class="floor" y="190" width="400" height="60" />
			<text class="sum" x="200" y="229" text-anchor="middle">
				<tspan class="guilty">6 guilty</tspan> ÷ 10 who match = 60%
			</text>
		{:else if scene === 2}
			<rect class="floor" y="190" width="400" height="60" />
			<g transform="translate(330,232) scale(1.2)"><StickFigure detective pose="think" /></g>
			<text class="sum" x="150" y="52" text-anchor="middle">Your guess: 57%</text>
			<rect class="track" x="30" y="92" width="240" height="12" rx="6" />
			<rect class="zone" x="150" y="84" width="48" height="28" rx="4" />
			<circle class="thumb" cx="167" cy="98" r="15" />
			<text x="30" y="138">0%</text>
			<text x="270" y="138" text-anchor="end">100%</text>
			<text class="near" x="174" y="138" text-anchor="middle">Right</text>
		{:else}
			<rect class="track" x="30" y="58" width="340" height="16" rx="4" />
			<rect class="zone" x="285" y="58" width="85" height="16" rx="4" />
			<path class="mark" d="M285 48V84" />
			<text x="285" y="38" text-anchor="middle">75%</text>
			<text x="156" y="104" text-anchor="middle">Let go</text>
			<text class="near" x="328" y="104" text-anchor="middle">Accuse</text>
			<rect class="floor" y="206" width="400" height="44" />
			<g transform="translate(156,232) scale(1.05)"><StickFigure pose="wave" /></g>
			<g transform="translate(328,232) scale(1.05)">
				<StickFigure pose="caught" tone="guilty" clues={['crumbs']} />
			</g>
			<g transform="translate(52,232) scale(1.05)"><StickFigure detective pose="step" /></g>
		{/if}
	</svg>
{:else}
	<svg viewBox="0 0 400 150" aria-hidden="true" focusable="false">
		<rect class="wall" width="400" height="150" />
		<rect class="floor" y="118" width="400" height="32" />
		<g transform="translate(84,138) scale(1.05)">
			<StickFigure detective pose={scene === 'win' ? 'cheer' : 'shrug'} />
		</g>
		<g transform="translate(316,138) scale(1.05)">
			{#if scene === 'win'}
				<StickFigure pose="caught" tone="guilty" clues={['crumbs']} />
			{:else}
				<StickFigure pose="wave" clues={['samosa']} />
			{/if}
		</g>
		{#each [0, 1, 2] as i (i)}
			<path
				class={['heart', { lost: scene === 'lose' }]}
				transform={`translate(${172 + i * 28},40)`}
				d="M0 10L-10 0a6 6 0 0 1 10 -7a6 6 0 0 1 10 7z"
			/>
		{/each}
		<text x="200" y="74" text-anchor="middle">Trust</text>
	</svg>
{/if}

<style>
	.wall {
		fill: var(--second-tint);
	}
	.floor {
		fill: var(--surface-muted);
	}
	.table {
		fill: none;
		stroke: var(--art-wood);
		stroke-width: 9;
	}
	text {
		fill: var(--ink);
		font-size: 17px;
		font-weight: 700;
	}
	.sum {
		font-size: 21px;
	}
	.guilty {
		fill: var(--first-ink);
	}
	.track {
		fill: var(--surface);
		stroke: var(--edge);
		stroke-width: 2;
	}
	.zone {
		fill: var(--correct-strong);
	}
	.near {
		fill: var(--correct);
	}
	.thumb {
		fill: var(--second-strong);
		stroke: var(--surface);
		stroke-width: 3;
	}
	.mark {
		stroke: var(--ink);
		stroke-width: 4;
	}
	.heart {
		fill: var(--first-strong);
		stroke: var(--first-strong);
		stroke-width: 2;
	}
	.heart.lost {
		fill: none;
		stroke: var(--edge);
	}
</style>
