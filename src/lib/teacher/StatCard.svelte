<script lang="ts">
	/** One number, with a large faint icon behind it. Goes in a <dl class="tiles">. */
	import type { Component } from 'svelte';

	interface Props {
		label: string;
		value: string | number;
		/** Out of how many */
		of?: number;
		icon: Component<{ size?: number; 'aria-hidden'?: 'true' }>;
		/** In the first colour of the theme, for a number to keep an eye on */
		watch?: boolean;
	}
	let { label, value, of, icon: Icon, watch = false }: Props = $props();
</script>

<div class="stat lively lift" class:watch>
	<dt>{label}</dt>
	<dd>
		{value}{#if of}&nbsp;<small>of {of}</small>{/if}<span class="mark">
			<Icon size={92} aria-hidden="true" />
		</span>
	</dd>
</div>

<style>
	.stat {
		--tone: var(--second-ink);
		--glow: 5%;
		--dots: 22%;
		position: relative;
		isolation: isolate;
		overflow: hidden;
		/* A glow in the corner of the icon, and dots that fade out behind the words */
		background-image:
			radial-gradient(
				circle at 100% 100%,
				color-mix(in srgb, var(--tone) var(--glow), transparent),
				transparent 62%
			),
			linear-gradient(105deg, var(--surface) 40%, transparent 95%),
			radial-gradient(
				color-mix(in srgb, var(--tone) var(--dots), transparent) 1px,
				transparent 1.5px
			);
		background-size:
			auto,
			auto,
			12px 12px;
	}
	:global(:root[data-theme='dark']) .stat {
		--glow: 14%;
		--dots: 34%;
	}
	.watch {
		--tone: var(--first-ink);
		--hover-line: color-mix(in srgb, var(--first-ink) 70%, var(--surface));
	}
	.mark {
		position: absolute;
		right: -12px;
		bottom: -20px;
		z-index: -1;
		color: var(--tone);
		opacity: 0.16;
		transition:
			transform var(--dur-play) var(--spring),
			opacity var(--dur-step) var(--ease);
	}
	:global(:root[data-theme='dark']) .mark {
		opacity: 0.2;
	}
	.mark > :global(svg) {
		display: block;
	}
	@media (hover: hover) {
		.stat.stat:hover .mark {
			opacity: 0.32;
			transform: translate(calc(-8px * var(--move)), calc(-8px * var(--move)))
				rotate(calc(-10deg * var(--move))) scale(calc(1 + 0.08 * var(--move)));
		}
	}
</style>
