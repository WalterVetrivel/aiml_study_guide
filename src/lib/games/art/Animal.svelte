<svelte:options namespace="svg" />

<script lang="ts">
	/** An animal of Twenty Questions, about 90 wide and 80 high. (0, 0) is in the middle. */
	import type { AnimalName } from '../types';

	let { name }: { name: AnimalName } = $props();
</script>

{#snippet eyes(x: number, y: number, r = 3.5)}
	<circle class="dark" cx={-x} cy={y} {r} /><circle class="dark" cx={x} cy={y} {r} />
{/snippet}

{#if name === 'cow'}
	<path class="horn" d="M-20 -24q-16 -2 -14 -16q6 8 18 8zM20 -24q16 -2 14 -16q-6 8 -18 8z" />
	<path class="black" d="M-22 -18q-20 -4 -22 8q8 8 22 2zM22 -18q20 -4 22 8q-8 8 -22 2z" />
	<path class="white" d="M-24 -22q24 -16 48 0l-4 40h-40z" />
	<path class="black" d="M-24 -22q10 -8 18 -8q4 18 -14 26z" />
	<ellipse class="pink" cy="20" rx="25" ry="17" />
	<path class="line" d="M-9 17v5M9 17v5M-8 29q8 5 16 0" />
	{@render eyes(12, -6)}
{:else if name === 'goat'}
	<path class="wood" d="M-8 -22q-10 -20 -26 -14q12 2 14 18zM8 -22q10 -20 26 -14q-12 2 -14 18z" />
	<path class="grey" d="M-18 -12l-24 6q8 10 22 4zM18 -12l24 6q-8 10 -22 4z" />
	<path class="white" d="M-20 -22h40l-6 40q-14 10 -28 0z" />
	<path class="grey" d="M-6 22h12l-6 20z" />
	<path class="pink" d="M-7 8h14l-7 8z" /><path class="line" d="M0 16v5M-7 23q7 4 14 0" />
	{@render eyes(11, -6)}
{:else if name === 'lion'}
	<path
		class="brown"
		d="M0 -42l12 6l14 -2l6 13l11 8l-3 14l3 14l-11 9l-6 13l-14 -2l-12 7l-12 -7l-14 2l-6 -13l-11 -9l3 -14l-3 -14l11 -8l6 -13l14 2z"
	/>
	<circle class="gold" r="27" /><ellipse class="cream" cy="12" rx="14" ry="11" />
	<path class="dark" d="M-6 3h12l-6 7z" /><path class="line" d="M0 10v5M-8 17q4 4 8 -2q4 6 8 2" />
	{@render eyes(11, -6)}
{:else if name === 'cat'}
	<path class="grey" d="M-28 -34L-6 -20H6L28 -34L30 6q-4 26 -30 26t-30 -26z" />
	<path class="pink" d="M-23 -24l9 7l-9 7zM23 -24l-9 7l9 7zM-5 9h10l-5 6z" />
	<path
		class="line"
		d="M0 15v4M-8 21q4 4 8 -2q4 6 8 2M-44 6l18 4M-44 18l18 -2M44 6l-18 4M44 18l-18 -2"
	/>
	<path class="line" d="M-6 -20v8M6 -20v8M0 -20v10" />
	{@render eyes(13, -1, 4)}
{:else if name === 'rabbit'}
	<path class="cream" d="M-8 -12q-20 -12 -14 -30q16 2 18 28zM8 -12q20 -12 14 -30q-16 2 -18 28z" />
	<path class="pink" d="M-10 -18q-10 -8 -8 -18q8 4 10 17zM10 -18q10 -8 8 -18q-8 4 -10 17z" />
	<ellipse class="cream" cy="12" rx="27" ry="25" />
	<path class="pink" d="M-5 11h10l-5 6z" /><path class="line" d="M0 17v4M-7 23q4 2 7 -2q3 4 7 2" />
	<path class="white" d="M-5 25h10v8h-10z" />
	{@render eyes(12, 4)}
{:else if name === 'bat'}
	<path
		class="black"
		d="M-10 -4q-14 -18 -36 -14q8 10 2 22q8 -2 12 6q8 -4 12 6q6 -4 12 4zM10 -4q14 -18 36 -14q-8 10 -2 22q-8 -2 -12 6q-8 -4 -12 6q-6 -4 -12 4z"
	/>
	<ellipse class="brown" cy="14" rx="14" ry="20" />
	<path class="brown" d="M-15 -34l8 10h14l8 -10l1 20q-4 12 -16 12t-16 -12z" />
	<ellipse class="cream" cy="-8" rx="7" ry="5" /><circle class="dark" cy="-10" r="2.5" />
	<path class="line" d="M-6 33v7M6 33v7" />
	{@render eyes(7, -18, 3)}
{:else if name === 'parrot'}
	<path class="blue" d="M-6 22L-18 42L-2 36L4 42L8 20z" />
	<path class="green" d="M-18 -18q4 -20 22 -20t20 22q2 34 -18 44q-30 -6 -24 -46z" />
	<path class="blue" d="M-18 -8q22 6 18 34q-20 -6 -18 -34z" />
	<circle class="white" cx="10" cy="-20" r="9" /><circle class="dark" cx="11" cy="-20" r="4" />
	<path class="red" d="M22 -24q18 2 12 22q-4 -8 -14 -8z" />
	<path class="line" d="M0 30v8M8 28v10" />
{:else if name === 'eagle'}
	<path
		class="brown"
		d="M-8 0q-14 -26 -38 -22q2 10 8 12q-2 8 6 10q0 8 10 8l14 6zM8 0q14 -26 38 -22q-2 10 -8 12q2 8 -6 10q0 8 -10 8l-14 6z"
	/>
	<path class="brown" d="M-13 -8h26l-3 32l-10 14l-10 -14z" />
	<path class="white" d="M-14 -4q-4 -30 14 -30t14 30l-7 -4l-7 6l-7 -6z" />
	<path class="gold" d="M-6 -16h12q0 10 -6 14q-6 -4 -6 -14z" />
	<path class="line" d="M-11 -24l8 4M11 -24l-8 4" />
	{@render eyes(6, -18, 2.5)}
{:else if name === 'penguin'}
	<path class="gold" d="M-18 36q8 -8 16 0zM2 36q8 -8 16 0z" />
	<path
		class="black"
		d="M0 -40q22 0 22 24q18 20 12 34q-8 -2 -10 -8q0 26 -24 26t-24 -26q-2 6 -10 8q-6 -14 12 -34q0 -24 22 -24z"
	/>
	<path
		class="white"
		d="M0 -12q-6 -12 -15 -8q-4 10 4 14q-8 8 -8 20q2 16 19 16t19 -16q0 -12 -8 -20q8 -4 4 -14q-9 -4 -15 8z"
	/>
	<path class="gold" d="M-6 -11h12l-6 8z" />
	{@render eyes(8, -16, 3)}
{:else if name === 'fish'}
	<path class="orange" d="M18 0L44 -22q-6 22 0 44z" />
	<path class="orange" d="M-4 -22q6 -14 20 -14q-4 8 0 20z" />
	<ellipse class="orange" cx="-8" rx="34" ry="24" />
	<path class="white" d="M-8 -24q14 24 0 48q10 0 18 -5q6 -19 0 -38q-8 -5 -18 -5z" />
	<circle class="white" cx="-26" cy="-6" r="7" /><circle class="dark" cx="-27" cy="-6" r="3.5" />
	<path class="line" d="M-40 8q6 4 10 0" />
{:else if name === 'snake'}
	<path class="coil" d="M36 32q-20 10 -40 4t-32 -4q-8 -14 14 -16h36q18 -4 8 -18t-22 -8" />
	<path class="stripe" d="M36 32q-20 10 -40 4t-32 -4q-8 -14 14 -16h36q18 -4 8 -18t-22 -8" />
	<path class="green" d="M4 -8q-26 6 -32 -8q0 -20 20 -18q18 2 18 16z" />
	<path class="tongue" d="M-26 -14l-14 4l-6 -4M-40 -10l-4 5" />
	<circle class="white" cx="-12" cy="-21" r="5" /><circle class="dark" cx="-13" cy="-21" r="2.5" />
{:else if name === 'crocodile'}
	<path
		class="leaf"
		d="M-44 10V-2q14 -8 26 -6q4 -14 16 -8q20 -6 46 14v12q-10 12 -26 14h-30q-6 -12 -32 -24z"
	/>
	<path class="white" d="M-42 4l5 9l5 -9l5 9l5 -9l5 9l5 -9zM-14 4l4 8l4 -8z" />
	<path class="leaf" d="M-44 14q20 10 34 8v8h-22q-14 -4 -12 -16z" />
	<path class="spikes" d="M4 -16l6 -9l6 11l8 -7l4 13l9 -4l3 12z" />
	<path class="leaf" d="M-2 20h12v16h-14zM24 18h12v18h-14z" />
	<circle class="white" cx="-9" cy="-10" r="6" /><circle class="dark" cx="-10" cy="-10" r="3" />
{:else}
	<path
		class="green"
		d="M-34 34q-14 -16 4 -28q-8 -14 6 -20q10 -4 24 -4t24 4q14 6 6 20q18 12 4 28z"
	/>
	<circle class="green" cx="-18" cy="-18" r="13" /><circle class="green" cx="18" cy="-18" r="13" />
	<circle class="white" cx="-18" cy="-19" r="8" /><circle class="white" cx="18" cy="-19" r="8" />
	<path class="line" d="M-20 2q20 14 40 0" />
	<path class="leaf" d="M-12 34q-2 -12 -14 -12q4 10 2 12zM12 34q2 -12 14 -12q-4 10 -2 12z" />
	{@render eyes(18, -19, 4)}
{/if}

<style>
	.white {
		fill: var(--art-white);
	}
	.cream {
		fill: var(--art-dust-light);
	}
	.dark {
		fill: var(--art-outline);
	}
	.black {
		fill: var(--art-visor);
	}
	.grey {
		fill: var(--art-metal-dark);
	}
	.brown {
		fill: var(--art-wood-dark);
	}
	.wood {
		fill: var(--art-wood);
	}
	.horn {
		fill: var(--art-road-line);
		stroke: var(--art-dust);
		stroke-width: 1.5;
	}
	.gold {
		fill: var(--art-samosa);
	}
	.orange {
		fill: var(--art-samosa-dark);
	}
	.pink {
		fill: var(--art-pink);
	}
	.red {
		fill: var(--art-alarm);
	}
	.green {
		fill: var(--art-leaf);
	}
	.leaf,
	.spikes {
		fill: var(--art-leaf-dark);
	}
	.blue {
		fill: var(--art-water);
	}
	.line,
	.tongue {
		fill: none;
		stroke: var(--art-outline);
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-width: 2.5;
	}
	.tongue {
		stroke: var(--art-alarm);
	}
	.coil,
	.stripe {
		fill: none;
		stroke: var(--art-leaf);
		stroke-linecap: round;
		stroke-width: 13;
	}
	.stripe {
		stroke: var(--art-leaf-dark);
		stroke-linecap: butt;
		stroke-dasharray: 5 9;
	}
</style>
