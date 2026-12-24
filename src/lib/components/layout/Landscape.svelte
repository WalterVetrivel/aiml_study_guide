<script lang="ts">
	/** The home page hills, barely visible, fixed behind the content of every page. Decorative only. */
	import { hills } from '#lib/components/pages/hills';
</script>

<svg
	class="landscape"
	viewBox="0 0 1100 440"
	preserveAspectRatio="xMidYMax slice"
	aria-hidden="true"
	focusable="false"
>
	{#each hills as d, i (d)}<path class="hill-{i + 1}" {d} />{/each}
</svg>

<style>
	.landscape {
		position: fixed;
		inset: auto 0 0;
		z-index: -1;
		width: 100%;
		height: 62vh;
		pointer-events: none;
	}

	/* The mix is as strong as it can be with text on the hills still at 4.5:1 */
	.hill-1 {
		fill: color-mix(in srgb, var(--hill-1) var(--hill-share), var(--paper));
	}

	.hill-2 {
		fill: color-mix(in srgb, var(--hill-2) var(--hill-share), var(--paper));
	}

	.hill-3 {
		fill: color-mix(in srgb, var(--hill-3) var(--hill-share), var(--paper));
	}

	.hill-4 {
		fill: color-mix(in srgb, var(--hill-4) calc(var(--hill-share) * 0.8), var(--paper));
	}

	@media print, (forced-colors: active) {
		.landscape {
			display: none;
		}
	}
</style>
