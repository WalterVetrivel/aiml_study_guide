<svelte:options namespace="svg" />

<script lang="ts">
	/** The explorer of Cave of Clues: a student with a helmet and a lamp, 105 tall. (0, 0) is between the feet. */
	import type { Pose } from '../types';
	import StickFigure from './StickFigure.svelte';

	let { pose = 'stand' }: { pose?: Pose } = $props();
</script>

<StickFigure {pose} />
<path class="helmet" d="M-19 -91q0 -20 19 -20t19 20q-19 -7 -38 0z" />
<circle class="lamp" cy="-102" r="6" />

<style>
	.helmet {
		fill: var(--first-strong);
	}
	.lamp {
		fill: var(--art-lamp);
		stroke: var(--art-outline);
		stroke-width: 2;
	}
</style>
