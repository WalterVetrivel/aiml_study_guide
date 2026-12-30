<svelte:options namespace="svg" />

<script lang="ts">
	/** One thing in a room of the cave, about 60 wide. (0, 0) is its middle. */
	import type { Sign } from '../types';
	import Beast from './Beast.svelte';

	let { sign }: { sign: Sign } = $props();
</script>

{#if sign === 'pit'}
	<ellipse class="rim" rx="36" ry="22" /><ellipse class="hole" cy="4" rx="30" ry="16" />
{:else if sign === 'maybe'}
	<ellipse class="dashed" rx="34" ry="20" />
{:else if sign === 'board'}
	<path class="post" d="M0 6V32" />
	<path class="plank" d="M0 -30L28 14H-28z" />
	<path class="bang" d="M0 -14V0M0 7V8" />
{:else if sign === 'safe'}
	<circle class="leaf" r="21" /><path class="tick" d="M-9 1L-2 8L10 -7" />
{:else if sign === 'gem'}
	<g class="gem">
		<path class="stone" d="M-26 -8L-14 -24H14L26 -8L0 24z" />
		<path class="face" d="M-26 -8H26L0 24zM-9 -8L0 24L9 -8z" />
		<path class="cut" d="M-26 -8H26M-9 -8L0 24L9 -8L0 -24z" />
		<path class="spark" d="M30 -32l3 7l7 3l-7 3l-3 7l-3 -7l-7 -3l7 -3z" />
	</g>
{:else if sign === 'breeze'}
	<path class="wind" d="M-18 -6H8a7 7 0 1 0 -7 -7M-14 3H16a7 7 0 1 1 -7 7M-18 12H-2" />
{:else if sign === 'smell'}
	<path class="fume" d="M-11 14q-8 -7 0 -14t0 -14M1 14q-8 -7 0 -14t0 -14M13 14q-8 -7 0 -14t0 -14" />
{:else if sign === 'note'}
	<path class="paper" d="M-14 -16H14V16H-14z" /><path class="ink" d="M-8 -7H8M-8 0H8M-8 7H2" />
{:else}
	<path class="fur" d="M-36 34V0a36 32 0 0 1 72 0V34l-12 -7l-12 7l-12 -7l-12 7l-12 -7z" />
	<g transform="translate(0,14) scale(0.44)">
		<Beast mood={sign === 'monster' ? 'angry' : 'happy'} />
	</g>
{/if}

<style>
	.rim {
		fill: var(--art-metal-dark);
	}
	.hole {
		fill: var(--art-outline);
	}
	.dashed {
		fill: none;
		stroke: var(--art-lamp);
		stroke-dasharray: 7 6;
		stroke-width: 4;
	}
	.post,
	.bang,
	.tick,
	.cut,
	.wind,
	.fume,
	.ink {
		fill: none;
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-width: 5;
	}
	.post {
		stroke: var(--art-wood);
	}
	.plank {
		fill: var(--art-lamp);
		stroke: var(--art-alarm);
		stroke-linejoin: round;
		stroke-width: 5;
	}
	.bang {
		stroke: var(--art-outline);
	}
	.leaf {
		fill: var(--art-leaf-dark);
	}
	.tick {
		stroke: var(--art-white);
	}
	.stone {
		fill: var(--art-water);
	}
	.face {
		fill: var(--art-white);
		fill-opacity: 0.35;
	}
	.cut {
		stroke: var(--art-white);
		stroke-width: 2;
	}
	.spark {
		fill: var(--art-lamp);
	}
	.wind {
		stroke: var(--second-ink);
		stroke-width: 4;
	}
	.fume {
		stroke: var(--correct);
		stroke-width: 4;
	}
	.paper {
		fill: var(--art-white);
		stroke: var(--art-wood-dark);
		stroke-width: 3;
	}
	.ink {
		stroke: var(--art-wood-dark);
		stroke-width: 3;
	}
	.fur {
		fill: var(--second-strong);
	}

	@media (prefers-reduced-motion: no-preference) {
		:global([data-motion='full']) .spark {
			animation: twinkle 900ms ease-in-out infinite alternate;
		}
		:global([data-motion='full']) .wind {
			animation: blow 1.1s ease-in-out infinite alternate;
		}
		:global([data-motion='full']) .fume {
			animation: rise 1.3s ease-in-out infinite alternate;
		}
	}
	@keyframes twinkle {
		from {
			opacity: 0.2;
		}
	}
	@keyframes blow {
		from {
			transform: translateX(-3px);
		}
		to {
			transform: translateX(3px);
		}
	}
	@keyframes rise {
		from {
			transform: translateY(2px);
		}
		to {
			transform: translateY(-3px);
		}
	}
</style>
