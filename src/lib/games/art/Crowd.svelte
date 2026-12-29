<script lang="ts">
	/**
	 * A crowd of up to 1,000 small figures in rows. One drawing is used again for
	 * each figure, so that a phone can move them all. The numbers beside it say the same.
	 */
	import type { Tone } from '../types';

	interface Props {
		/** The tone of each figure, in order */
		tones: Tone[];
		columns?: number;
		label: string;
	}

	let { tones, columns = 20, label }: Props = $props();
	const id = $props.id();
	const rows = $derived(Math.ceil(tones.length / columns));
</script>

<svg viewBox={`0 0 ${columns * 26} ${rows * 56 + 12}`} role="img" aria-label={label}>
	<defs>
		<symbol id={`${id}-one`} viewBox="-15 -56 30 60" overflow="visible">
			<path d="M0 -36V-18L-6 0M0 -18L6 0M-9 -22L0 -32L9 -22" />
			<circle cy="-44" r="7" />
		</symbol>
	</defs>
	{#each tones as tone, i (i)}
		<use
			href={`#${id}-one`}
			class={[tone, { moving: tones.length <= 200 }]}
			x={(i % columns) * 26}
			y={Math.floor(i / columns) * 56 + 2}
			width="26"
			height="52"
		/>
	{/each}
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		height: auto;
	}
	use {
		color: var(--ink-muted);
		fill: var(--surface);
		stroke: currentColor;
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-width: 3.5;
	}
	.moving {
		transition:
			transform var(--dur-play) var(--ease),
			color var(--dur-play) var(--ease),
			fill var(--dur-play) var(--ease);
	}
	/* Those who match the clue step forward */
	:is(.match, .guilty) {
		transform: translateY(5px);
	}
	.match {
		color: var(--second-ink);
		fill: var(--second-tint);
	}
	.guilty {
		color: var(--first-ink);
		fill: var(--first-strong);
	}
	.out {
		color: var(--line-control);
	}
	symbol path {
		fill: none;
	}
</style>
