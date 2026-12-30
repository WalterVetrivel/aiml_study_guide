<script lang="ts">
	/** The pictures of the How to play guide */
	import Robot from '../art/Robot.svelte';
	import Room from '../art/Room.svelte';

	let { scene }: { scene: number | 'win' | 'lose' } = $props();
	const cards = [
		['this room is dirty', 'Clean'],
		['this is the living room', 'Go right'],
		['this is the kitchen', 'Go left']
	];
</script>

{#if typeof scene === 'number'}
	<svg viewBox="0 0 400 250" aria-hidden="true" focusable="false">
		{#if scene === 0}
			<g transform="translate(0,-6) scale(1.5)"><Room kind="living" dirt={2} /></g>
			<g transform="translate(300,-6) scale(1.5)"><Room kind="kitchen" dirt={1} /></g>
			<g transform="translate(178,196) scale(1.5)"><Robot facing="right" /></g>
		{:else if scene === 1}
			<rect class="wall" width="400" height="250" />
			{#each cards as [when, then], i (when)}
				<g transform={`translate(100,${22 + i * 72})`}>
					<rect class={['card', { on: i === 0 }]} width="284" height="62" rx="4" />
					<circle class="place" cx="28" cy="31" r="15" />
					<text class="number" x="28" y="37" text-anchor="middle">{i + 1}</text>
					<text x="56" y="26">If {when}</text>
					<text class="then" x="56" y="49">→ {then}</text>
				</g>
			{/each}
			<g transform="translate(50,176) scale(0.95)"><Robot mood="thinking" facing="right" /></g>
		{:else}
			<g transform="translate(0,-2) scale(1)"><Room kind="living" /></g>
			<g transform="translate(200,-2)"><Room kind="kitchen" dirt={1} /></g>
			<g transform="translate(92,134)"><Robot mood="cleaning" facing="right" /></g>
			<path class="way" d="M150 142H262M248 130L264 142L248 154" />
			<rect class="wall" y="168" width="400" height="82" />
			<text class="points good" x="100" y="206" text-anchor="middle">+10</text>
			<text x="100" y="232" text-anchor="middle">Clean a dirty room</text>
			<text class="points bad" x="300" y="206" text-anchor="middle">−1</text>
			<text x="300" y="232" text-anchor="middle">Any other move</text>
		{/if}
	</svg>
{:else}
	<svg viewBox="0 0 400 150" aria-hidden="true" focusable="false">
		<g transform="translate(0,-20)"><Room kind="living" dirt={scene === 'win' ? 0 : 2} /></g>
		<g transform="translate(200,-20)"><Room kind="kitchen" dirt={scene === 'win' ? 0 : 1} /></g>
		<g transform="translate(200,112) scale(1.1)">
			<Robot mood={scene === 'win' ? 'happy' : 'flat'} />
		</g>
	</svg>
{/if}

<style>
	.wall {
		fill: var(--second-tint);
	}
	.card {
		fill: var(--surface);
	}
	.card.on {
		stroke: var(--second-ink);
		stroke-width: 3;
	}
	.place {
		fill: var(--second-strong);
	}
	text {
		fill: var(--ink);
		font-size: 17px;
	}
	.number {
		fill: var(--on-strong);
		font-weight: 700;
	}
	.then {
		font-weight: 700;
	}
	.points {
		font-size: 30px;
		font-weight: 700;
	}
	.good {
		fill: var(--correct);
	}
	.bad {
		fill: var(--incorrect);
	}
	.way {
		fill: none;
		stroke: var(--first-strong);
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-width: 6;
	}
</style>
