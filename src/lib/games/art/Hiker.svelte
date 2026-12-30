<svelte:options namespace="svg" />

<script lang="ts">
	/** The hiker of Foggy Valley: a student with a sun hat and a backpack, 105 tall. (0, 0) is between the feet. */
	import type { Pose } from '../types';
	import StickFigure from './StickFigure.svelte';

	let { pose = 'stand' }: { pose?: Pose } = $props();
</script>

<path class="pack" d="M-20 -66h16v30h-16q-6 0 -6 -6v-18q0 -6 6 -6z" /><path
	class="mat"
	d="M-25 -74h20v10h-20z"
/>
<StickFigure {pose} />
<path class="hat" d="M-28 -90q28 -10 56 0q-28 8 -56 0zM-14 -94q0 -18 14 -18t14 18z" />

<style>
	.pack {
		fill: var(--first-strong);
	}
	.mat {
		fill: var(--art-lamp);
	}
	.hat {
		fill: var(--art-wood-dark);
	}
</style>
