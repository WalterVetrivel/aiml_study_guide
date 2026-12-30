<svelte:options namespace="svg" />

<!-- A mango, 34 wide. (0, 0) is its middle. -->
<g>
	<path class="stem" d="M2 -17V-23" />
	<path class="leaf" d="M2 -20q9 -9 17 -3q-7 8 -17 3z" />
	<path
		class="skin"
		d="M1 -18C13 -18 18 -8 17 2C16 13 7 18 -3 17C-13 16 -18 7 -16 -2C-14 -11 -9 -17 1 -18z"
	/>
</g>

<style>
	.stem {
		stroke: var(--art-wood-dark);
		stroke-width: 3;
	}
	.leaf {
		fill: var(--art-leaf);
	}
	.skin {
		fill: var(--art-lamp);
		stroke: var(--art-samosa);
		stroke-width: 2.5;
	}
</style>
