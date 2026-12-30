<script lang="ts">
	/** The picture of a game on its card, 320 by 180. Decorative: the card has the name. */
	import type { GameId } from '../games';
	import Mango from './Mango.svelte';
	import Office from './Office.svelte';
	import Robot from './Robot.svelte';
	import Room from './Room.svelte';
	import Samosa from './Samosa.svelte';
	import StickFigure from './StickFigure.svelte';
	import Van from './Van.svelte';

	let { game }: { game: GameId } = $props();
	const blocks = [
		[0, 62, 48],
		[52, 36, 40],
		[96, 74, 34],
		[134, 48, 46],
		[184, 82, 38],
		[226, 56, 44],
		[274, 30, 46]
	];
</script>

<svg viewBox="0 0 320 180" aria-hidden="true" focusable="false">
	{#if game === 'dust-duty'}
		<g transform="translate(-18,-45) scale(1.32)"><Room kind="living" dirt={2} /></g><g
			transform="translate(236,-45) scale(1.32)"
		>
			<Room kind="kitchen" />
		</g>
		<g transform="translate(128,146) scale(1.15)"><Robot mood="cleaning" facing="right" /></g>
	{:else if game === 'city-courier'}
		<rect class="sky" width="320" height="180" /><circle class="sun" cx="262" cy="34" r="15" />
		{#each blocks as [x, y, w], i (x)}
			<rect class={`block-${i % 3}`} {x} {y} width={w} height="110" />
			{#each [0, 1, 2] as r (r)}<path
					class="windows"
					d={`M${x + 9} ${y + 14 + r * 20}h8M${x + w - 17} ${y + 14 + r * 20}h8`}
				/>{/each}
		{/each}
		<rect class="grass" y="128" width="320" height="10" /><rect
			class="road"
			y="138"
			width="320"
			height="42"
		/><path class="lines" d="M0 159H352" />
		<g transform="translate(120,158) scale(1.05)"><Van driving /></g>
		<g class="place">
			<path class="pin" d="M254 142q-24 -30 -24 -48a24 24 0 0 1 48 0q0 18 -24 48z" /><circle
				class="hole"
				cx="254"
				cy="94"
				r="9"
			/>
		</g>
	{:else if game === 'stick-detective'}
		<rect class="wall" width="320" height="180" /><rect
			class="floor"
			y="142"
			width="320"
			height="38"
		/>
		{#each [112, 152, 192, 232, 272] as x, i (x)}
			<g transform={`translate(${x},${i === 2 ? 166 : 150}) scale(${i === 2 ? 1.05 : 0.9})`}>
				<g class={i === 2 ? 'caught' : `person p${i}`}>
					<StickFigure
						pose={(['stand', 'shrug', 'caught', 'think', 'wave'] as const)[i]}
						tone={i === 2 ? 'guilty' : 'plain'}
						clues={i === 2 ? ['crumbs'] : []}
					/>
				</g>
			</g>
		{/each}
		<g transform="translate(50,170) scale(1.25)">
			<g class="detective"><StickFigure detective pose="step" /></g>
		</g>
		<g transform="translate(262,34) scale(0.62)"><Samosa count={1} /></g>
	{:else if game === 'orchard-duel'}
		<rect class="sky" width="320" height="180" /><circle class="sun" cx="40" cy="36" r="17" />
		<path class="block-0" d="M0 128Q90 88 180 118T320 104V180H0z" />
		<path class="trunk" d="M146 162Q156 120 150 84L118 58M152 108Q168 88 204 60M152 92V44" />
		<g class="crown">
			<circle cx="112" cy="52" r="36" /><circle cx="160" cy="36" r="38" />
			<circle cx="208" cy="54" r="35" />
		</g>
		<path class="trunk thin" d="M152 100L118 58M152 108L204 60M152 92V38" />
		<rect class="grass" y="156" width="320" height="24" />
		{#each [[104, 74], [156, 66], [212, 78]] as [x, y], i (x)}
			<g transform={`translate(${x},${y})`}><g class={`fruit p${i}`}><Mango /></g></g>
		{/each}
		<g transform="translate(66,170) scale(0.95)">
			<g class="detective"><StickFigure pose="wave" /></g>
		</g>
		<g transform="translate(258,152) scale(0.95)"><Robot mood="thinking" facing="left" /></g>
	{:else}
		<g transform="translate(-22,-8) scale(0.74)">
			<Office boss="angry" analyst="worried" lively />
		</g>
	{/if}
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		height: auto;
		border-radius: var(--radius);
	}
	.sky {
		fill: var(--sky);
	}
	.sun {
		fill: var(--day-star);
	}
	.block-0 {
		fill: var(--hill-1);
	}
	.block-1 {
		fill: var(--hill-2);
	}
	.block-2 {
		fill: var(--folder-second-back);
	}
	.windows {
		stroke: var(--art-lamp);
		stroke-width: 9;
	}
	.grass {
		fill: var(--art-leaf);
	}
	.road {
		fill: var(--art-road);
	}
	.lines {
		stroke: var(--art-road-line);
		stroke-dasharray: 18 14;
		stroke-width: 3;
	}
	.pin {
		fill: var(--first-strong);
	}
	.hole {
		fill: var(--art-white);
	}
	.wall {
		fill: var(--second-tint);
	}
	.trunk {
		fill: none;
		stroke: var(--art-wood-dark);
		stroke-linecap: round;
		stroke-width: 16;
	}
	.thin {
		stroke-width: 7;
	}
	.crown {
		fill: var(--art-leaf);
	}
	.floor {
		fill: var(--surface-muted);
	}

	/* A little life in every picture. The robot has its own in Robot.svelte. */
	@media (prefers-reduced-motion: no-preference) {
		:global([data-motion='full']) .lines {
			animation: pass 900ms linear infinite;
		}
		:global([data-motion='full']) .place {
			animation: bounce 900ms ease-in-out infinite alternate;
		}
		:global([data-motion='full']) .detective {
			animation: look 2.4s ease-in-out infinite alternate;
		}
		:global([data-motion='full']) .fruit {
			transform-origin: 0 -22px;
			animation: swing 1.6s ease-in-out infinite alternate;
		}
		:global([data-motion='full']) .person {
			animation: sway 1.8s ease-in-out infinite alternate;
		}
		:global([data-motion='full']) .p1 {
			animation-delay: -600ms;
		}
		:global([data-motion='full']) .p3 {
			animation-delay: -1.2s;
		}
		:global([data-motion='full']) .p4 {
			animation-delay: -1.6s;
		}
		:global([data-motion='full']) .caught {
			animation: tremble 140ms linear infinite alternate;
		}
	}

	@keyframes pass {
		to {
			transform: translateX(-32px);
		}
	}
	@keyframes bounce {
		to {
			transform: translateY(-7px);
		}
	}
	@keyframes look {
		from {
			transform: rotate(-3deg);
		}
		to {
			transform: translateX(7px) rotate(5deg);
		}
	}
	@keyframes sway {
		from {
			transform: rotate(-2deg);
		}
		to {
			transform: rotate(2deg);
		}
	}
	@keyframes swing {
		from {
			transform: rotate(-9deg);
		}
		to {
			transform: rotate(9deg);
		}
	}
	@keyframes tremble {
		from {
			transform: translateX(-0.8px);
		}
		to {
			transform: translateX(0.8px);
		}
	}
</style>
