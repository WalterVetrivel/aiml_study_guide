<svelte:options namespace="svg" />

<script lang="ts">
	/** The wheels turn and the van shakes a little */
	let { driving = false }: { driving?: boolean } = $props();
</script>

<!-- The courier's van from the side, 120 wide. (0, 0) is the road under its middle. -->
<g class={{ driving }}>
	<ellipse class="shadow" cy="1" rx="62" ry="6" />
	<g class="body">
		<path class="box" d="M-58 -62H18V-12H-58z" /><path
			class="cab"
			d="M18 -52H36q6 0 9 6l9 18q4 1 4 8v8H18z"
		/><path class="stripe" d="M-58 -26H18V-18H-58z" />
		<path class="glass" d="M25 -46H35q4 0 5 3l7 16H25z" /><rect
			class="lamp"
			x="52"
			y="-22"
			width="6"
			height="7"
			rx="2"
		/>
		<path class="parcel" d="M-31 -55h22v22h-22z" /><path class="tape" d="M-23 -55h6v22h-6z" />
	</g>
	{#each [-34, 34] as x (x)}<circle class="tyre" cx={x} cy="-9" r="11" /><circle
			class="hub"
			cx={x}
			cy="-9"
			r="4.500"
		/><g transform={`translate(${x},-9)`}><path class="spokes" d="M-7 0H7M0 -7V7" /></g>{/each}
</g>

<style>
	.shadow {
		fill: var(--art-outline);
		opacity: 0.2;
	}
	.box {
		fill: var(--art-white);
	}
	.cab,
	.stripe {
		fill: var(--first-strong);
	}
	.glass {
		fill: var(--art-water);
	}
	.lamp,
	.tape {
		fill: var(--art-lamp);
	}
	.parcel {
		fill: var(--art-wood);
	}
	.tyre {
		fill: var(--art-visor);
	}
	.hub {
		fill: var(--art-metal);
	}
	.spokes {
		stroke: var(--art-metal);
		stroke-width: 2;
	}

	@media (prefers-reduced-motion: no-preference) {
		:global([data-motion='full']) .driving .body {
			animation: shake 260ms ease-in-out infinite alternate;
		}
		:global([data-motion='full']) .driving .spokes {
			animation: roll 900ms linear infinite;
		}
	}

	@keyframes shake {
		to {
			transform: translateY(-1.5px);
		}
	}
	@keyframes roll {
		to {
			transform: rotate(360deg);
		}
	}
</style>
