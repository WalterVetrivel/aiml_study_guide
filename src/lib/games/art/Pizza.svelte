<svelte:options namespace="svg" />

<script lang="ts">
	/** A pizza hub: a round pizza with a letter on it, 30 wide. (0, 0) is in the middle. */
	let { letter = '' }: { letter?: string } = $props();
</script>

<circle class="crust" r="15" /><circle class="cheese" r="11.5" />
{#if letter}
	<text y="6.2" text-anchor="middle">{letter}</text>
{:else}
	<circle class="top" cx="-4" cy="-4" r="3" /><circle class="top" cx="5" cy="-2" r="3" />
	<circle class="top" cx="-1" cy="6" r="3" /><path class="leaf" d="M-7 3l4 0M4 5l3 2M1 -8l2 2" />
{/if}

<style>
	.crust {
		fill: var(--art-samosa-dark);
		stroke: var(--art-outline);
		stroke-width: 1.5;
	}
	.cheese {
		fill: var(--art-lamp);
	}
	.top {
		fill: var(--art-alarm);
	}
	.leaf {
		stroke: var(--art-leaf-dark);
		stroke-linecap: round;
		stroke-width: 2;
	}
	text {
		fill: var(--art-outline);
		font-size: 17px;
		font-weight: 700;
	}
</style>
