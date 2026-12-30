<svelte:options namespace="svg" />

<!-- @component The camp of Foggy Valley: a tent, a flag and a fire, 90 wide. (0, 0) is on the ground, in the middle. -->
<path class="pole" d="M-34 0V-78" /><path class="flag" d="M-34 -78l26 9l-26 9z" />
<path class="tent" d="M-24 0L6 -52L38 0z" /><path class="door" d="M-6 0L6 -34L18 0z" />
<path class="log" d="M44 0h20" /><path class="fire" d="M46 -3q0 -10 8 -18q8 8 8 18z" />

<style>
	.pole,
	.log {
		stroke: var(--art-wood-dark);
		stroke-linecap: round;
		stroke-width: 5;
	}
	.flag {
		fill: var(--art-alarm);
	}
	.tent {
		fill: var(--first-strong);
	}
	.door {
		fill: var(--art-outline);
	}
	.fire {
		fill: var(--art-lamp);
	}
</style>
