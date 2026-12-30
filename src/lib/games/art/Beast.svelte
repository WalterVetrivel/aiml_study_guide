<svelte:options namespace="svg" />

<script lang="ts">
	/** The head of the timetable monster, 150 wide and 88 tall. (0, 0) is the middle of its chin. */
	import type { BeastMood } from '../types';

	let { mood = 'grumpy' }: { mood?: BeastMood } = $props();
	const brows: Record<BeastMood, string> = {
		grumpy: 'M-44 -52L-14 -45M44 -52L14 -45',
		angry: 'M-46 -58L-12 -44M46 -58L12 -44',
		worried: 'M-44 -50L-16 -58M44 -50L16 -58',
		happy: 'M-42 -57q14 -8 26 0M42 -57q-14 -8 -26 0'
	};
</script>

<g class={['beast', mood]}>
	<!-- The horns are the rings of a wall calendar -->
	<path class="horn" d="M-58 -52q-16 -14 -8 -34q14 8 28 28zM58 -52q16 -14 8 -34q-14 8 -28 28z" />
	<path class="ear" d="M-20 -58v-16M0 -58v-20M20 -58v-16" />
	<rect class="head" x="-75" y="-62" width="150" height="72" rx="20" />
	<g class="eyes">
		{#if mood === 'happy'}
			<path class="line" d="M-40 -32q11 -13 22 0M18 -32q11 -13 22 0" />
		{:else}
			{#each [-29, 29] as x (x)}
				<circle class="white" cx={x} cy="-33" r="14" />
				<circle
					class="pupil"
					cx={x - Math.sign(x) * 3}
					cy={mood === 'worried' ? -36 : -31}
					r={mood === 'angry' ? 4 : 6}
				/>
			{/each}
		{/if}
	</g>
	<path class="line" d={brows[mood]} />
	{#if mood === 'angry'}
		<path class="mouth" d="M-30 -15H30q-2 20 -30 20t-30 -20z" />
		<path class="tooth" d="M-24 -15l6 9l6 -9zM-6 -15l6 9l6 -9zM12 -15l6 9l6 -9z" />
	{:else if mood === 'worried'}
		<path class="line" d="M-20 -8q7 -8 13 0t13 0t13 0" />
	{:else if mood === 'happy'}
		<path class="mouth" d="M-24 -17H24q-3 18 -24 18t-24 -18z" />
		<path class="tooth" d="M-14 -17l6 8l6 -8zM2 -17l6 8l6 -8z" />
		<path class="cheek" d="M-56 -18h8M48 -18h8" />
	{:else}
		<path class="line" d="M-22 -5q22 -10 44 0" />
		<path class="tooth" d="M-16 -7l4 -10l5 8zM16 -7l-4 -10l-5 8z" />
	{/if}
</g>

<style>
	.head {
		fill: var(--second-strong);
	}
	.horn,
	.tooth {
		fill: var(--art-lamp);
	}
	.tooth,
	.white {
		fill: var(--art-white);
	}
	.ear {
		stroke: var(--art-metal);
		stroke-linecap: round;
		stroke-width: 7;
	}
	.pupil,
	.mouth {
		fill: var(--art-outline);
	}
	.line {
		fill: none;
		stroke: var(--art-white);
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-width: 5;
	}
	.cheek {
		stroke: var(--art-lamp);
		stroke-linecap: round;
		stroke-width: 8;
	}

	@media (prefers-reduced-motion: no-preference) {
		:global([data-motion='full']) .eyes {
			transform-origin: 0 -33px;
			animation: blink 4.6s linear infinite;
		}
		:global([data-motion='full']) .angry {
			animation: shake 90ms linear 5 alternate;
		}
		:global([data-motion='full']) .happy {
			animation: bob 700ms ease-in-out infinite alternate;
		}
	}
	@keyframes blink {
		0%,
		95%,
		100% {
			transform: scaleY(1);
		}
		97.5% {
			transform: scaleY(0.1);
		}
	}
	@keyframes shake {
		from {
			transform: translateX(-4px);
		}
		to {
			transform: translateX(4px);
		}
	}
	@keyframes bob {
		to {
			transform: translateY(-3px);
		}
	}
</style>
