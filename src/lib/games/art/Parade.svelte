<script lang="ts">
	/**
	 * Everyone from the games in one place, 1200 by 300, for the top of the Games page.
	 * The left side is quiet, because the title is there. Decorative only.
	 */
	import Person from './Person.svelte';
	import Robot from './Robot.svelte';
	import StickFigure from './StickFigure.svelte';
	import Van from './Van.svelte';

	const stars = [
		[540, 50, 1],
		[606, 100, 0.6],
		[720, 52, 0.8],
		[958, 66, 0.6],
		[1150, 56, 1]
	];
	const star = 'M0 -20L6 -7L20 -5L10 5L12 19L0 12L-12 19L-10 5L-20 -5L-6 -7z';
	const blocks = [
		[560, 118, 54],
		[618, 92, 46],
		[668, 132, 60],
		[732, 106, 48]
	];
</script>

<svg viewBox="0 0 1200 300" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
	<rect class="sky" x="-900" y="-600" width="2100" height="900" />
	<circle class="sun" cx="850" cy="60" r="34" />
	<path class="far" d="M-900 190Q-300 120 0 170T480 150T860 160T1200 120V300H-900z" />
	{#each blocks as [x, y, w], i (x)}
		<rect class={`block-${i % 2}`} {x} {y} width={w} height="120" />
		{#each [0, 1, 2] as r (r)}
			<path
				class="window"
				d={`M${x + 10} ${y + 16 + r * 22}h9M${x + w - 19} ${y + 16 + r * 22}h9`}
			/>
		{/each}
	{/each}
	<path class="near" d="M-900 210Q-200 170 200 205T700 200T1200 180V300H-900z" />
	<rect class="grass" x="-900" y="222" width="2100" height="80" />
	<rect class="road" x="-900" y="252" width="2100" height="48" />
	<path class="lines" d="M-900 276H1240" />

	{#each stars as [x, y, size], i (x)}
		<g transform={`translate(${x},${y}) scale(${size})`}>
			<path class={['star', `s${i}`]} d={star} />
		</g>
	{/each}

	<g transform="translate(520,226) scale(0.95)">
		<g class="roam"><Robot mood="cleaning" facing="right" /></g>
	</g>

	<g transform="translate(660,240) scale(1.15)">
		<g class="chase"><StickFigure detective pose="step" /></g>
	</g>
	<g transform="translate(758,240) scale(1.05)">
		<g class="run"><StickFigure pose="caught" tone="guilty" clues={['samosa', 'crumbs']} /></g>
	</g>

	<g transform="translate(884,190) scale(0.72)"><Person who="analyst" mood="happy" /></g>
	<g transform="translate(1040,206) scale(0.86)"><Person who="boss" mood="angry" /></g>
	<path class="desk-top" d="M958 196h166v11H958z" /><path class="desk" d="M966 207h150v45H966z" />

	<g transform="translate(610,284) scale(0.85)"><g class="drive"><Van driving /></g></g>
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		height: 100%;
	}
	.sky {
		fill: var(--sky);
	}
	.sun {
		fill: var(--day-star);
	}
	.far {
		fill: var(--hill-1);
	}
	.near {
		fill: var(--hill-2);
	}
	.block-0 {
		fill: var(--folder-second-back);
	}
	.block-1 {
		fill: var(--folder-second-front);
	}
	.window {
		stroke: var(--sky);
		stroke-width: 10;
	}
	/* The lights are on and the stars are out only at night */
	:global(:root[data-theme='dark']) .window {
		stroke: var(--art-lamp);
	}
	.grass {
		fill: var(--art-leaf);
	}
	.road {
		fill: var(--art-road);
	}
	.lines {
		stroke: var(--art-road-line);
		stroke-dasharray: 24 18;
		stroke-width: 3;
	}
	.star {
		display: none;
		fill: var(--art-lamp);
		stroke: var(--art-samosa-dark);
		stroke-linejoin: round;
		stroke-width: 3;
	}
	:global(:root[data-theme='dark']) .star {
		display: inline;
	}
	.desk-top {
		fill: var(--art-wood);
	}
	.desk {
		fill: var(--art-wood-dark);
	}

	@media (prefers-reduced-motion: no-preference) {
		:global([data-motion='full']) .star {
			animation: float 2.2s ease-in-out infinite alternate;
		}
		:global([data-motion='full']) .s1 {
			animation-delay: -700ms;
		}
		:global([data-motion='full']) .s2 {
			animation-delay: -1.5s;
		}
		:global([data-motion='full']) .s3 {
			animation-delay: -2.1s;
		}
		:global([data-motion='full']) .s4 {
			animation-delay: -2.9s;
		}
		:global([data-motion='full']) .roam {
			animation: roam 5s ease-in-out infinite alternate;
		}
		:global([data-motion='full']) .chase {
			animation: chase 700ms ease-in-out infinite alternate;
		}
		:global([data-motion='full']) .run {
			animation: chase 500ms ease-in-out infinite alternate;
		}
		:global([data-motion='full']) .drive {
			animation: drive 14s ease-in-out infinite alternate;
		}
	}

	@keyframes float {
		from {
			transform: translateY(4px) rotate(-8deg);
		}
		to {
			transform: translateY(-6px) rotate(8deg);
		}
	}
	@keyframes roam {
		from {
			transform: translateX(-34px);
		}
		to {
			transform: translateX(34px);
		}
	}
	@keyframes chase {
		from {
			transform: rotate(-3deg);
		}
		to {
			transform: translateY(-4px) rotate(4deg);
		}
	}
	@keyframes drive {
		to {
			transform: translateX(560px);
		}
	}
</style>
