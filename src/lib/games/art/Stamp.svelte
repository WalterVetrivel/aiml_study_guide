<svelte:options namespace="svg" />

<script lang="ts">
	/** The boss's decision, 150 wide around (0, 0) */
	import type { Verdict } from '../types';

	let { verdict }: { verdict: Verdict } = $props();
	const text = $derived(verdict === 'approved' ? 'Approved' : 'Rejected');
</script>

<g class={['stamp', verdict]} transform="rotate(-7)">
	<rect class="paper" x="-76" y="-23" width="152" height="46" rx="6" />
	<rect class="ring" x="-71" y="-18" width="142" height="36" rx="4" />
	<path
		class="mark"
		d={verdict === 'approved' ? 'M-60 0l7 8 12 -15' : 'M-60 -7l14 14m0 -14l-14 14'}
	/>
	<text x="14" y="7" text-anchor="middle">{text}</text>
</g>

<style>
	.stamp {
		--mark: var(--correct);
	}
	.rejected {
		--mark: var(--incorrect);
	}
	.paper {
		fill: var(--surface);
	}
	.ring,
	.mark {
		fill: none;
		stroke: var(--mark);
		stroke-width: 3;
	}
	.mark {
		stroke-linecap: round;
		stroke-width: 4;
	}
	text {
		fill: var(--mark);
		font-size: 21px;
		font-weight: 700;
	}
</style>
