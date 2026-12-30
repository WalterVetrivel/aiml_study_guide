<script lang="ts">
	/** A medal with a ribbon. What is on it is the child: a path or a picture around 0,0, drawn with --mark. */
	import type { Snippet } from 'svelte';

	let { earned = false, children }: { earned?: boolean; children: Snippet } = $props();
</script>

<svg viewBox="-40 -40 80 96" class={{ earned }} aria-hidden="true" focusable="false">
	<path class="ribbon" d="M-20 18L-28 52L-12 44L-4 56L4 26zM20 18L28 52L12 44L4 56L-4 26z" />
	<path
		class="medal"
		d="M0 -36L11 -29L24 -29L29 -17L36 -6L32 7L31 20L19 25L9 33L-3 31L-15 33L-23 23L-33 16L-32 3L-37 -9L-28 -18L-23 -30L-10 -30z"
	/>
	<circle class="face" r="25" />
	{@render children()}
</svg>

<style>
	svg {
		--mark: var(--edge);
		display: block;
		width: 100%;
		height: auto;
	}
	.ribbon,
	.face {
		fill: var(--surface-muted);
	}
	.medal {
		fill: var(--surface);
		stroke: var(--edge);
		stroke-dasharray: 5 4;
		stroke-width: 2;
	}
	.earned {
		--mark: var(--on-strong);
	}
	.earned .ribbon {
		fill: var(--first-strong);
	}
	.earned .medal {
		fill: var(--art-lamp);
		stroke: none;
	}
	.earned .face {
		fill: var(--second-strong);
	}
</style>
