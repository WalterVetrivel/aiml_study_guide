<svelte:options namespace="svg" />

<script lang="ts">
	/** The vacuum robot of Dust Duty, about 80 wide. (0, 0) is its middle on the floor. */
	import type { Direction, RobotMood } from '../types';

	interface Props {
		mood?: RobotMood;
		facing?: Direction;
	}

	let { mood = 'ready', facing = 'down' }: Props = $props();

	const look = $derived({ left: -9, right: 9, up: 0, down: 0 }[facing]);
</script>

<g class={['robot', mood]}>
	<ellipse class="shadow" cy="16" rx="42" ry="13" />
	<g class="lifts">
		{#each [-1, 1] as side (side)}
			{#if mood === 'cheer'}
				<!-- The brushes are up in the air, on their arms -->
				<g class="arm" class:left={side < 0} transform={`translate(${side * 33},2)`}>
					<path class="stalk" d={`M0 0L${side * 11} -26`} />
					<path
						class="brush"
						transform={`translate(${side * 12},-30)`}
						d="M-10 0H10M0 -10V10M-7 -7L7 7M7 -7L-7 7"
					/>
				</g>
			{:else}
				<g transform={`translate(${side * 31},17)`}>
					<path class="brush" d="M-9 0H9M-5 -5L5 5M5 -5L-5 5" />
				</g>
			{/if}
		{/each}
		<path class="side" d="M-37 -2V8a37 15 0 0 0 74 0V-2z" />
		<path class="bumper" d="M-37 4a37 15 0 0 0 74 0v5a37 15 0 0 1 -74 0z" />
		<ellipse class="top" cy="-2" rx="37" ry="15" />
		<g class="head">
			<path class="stalk" d="M0 -34V-44" />
			<circle class="lamp" cy="-46" r="4.5" />
			<path class="dome" d="M-25 -4V-14a25 22 0 0 1 50 0V-4a25 9 0 0 1 -50 0z" />
			{#if facing === 'up'}
				<path class="vent" d="M-10 -18H10M-10 -12H10M-10 -6H10" />
			{:else}
				<g transform={`translate(${look},0)`}>
					<rect class="visor" x="-17" y="-25" width="34" height="18" rx="9" />
					{#if mood === 'happy' || mood === 'cheer'}
						<path class="eye-line" d="M-12 -14q4 -6 8 0M4 -14q4 -6 8 0" />
					{:else if mood === 'flat'}
						<path class="eye-line" d="M-11 -19l6 6m0 -6l-6 6M5 -19l6 6m0 -6l-6 6" />
					{:else if mood === 'grimace'}
						<path class="eye-line" d="M-13 -21l7 4 -7 4M13 -21l-7 4 7 4" />
					{:else if mood === 'cleaning'}
						<path class="eye-line" d="M-12 -16H-4M4 -16H12" />
					{:else}
						<circle
							class="eye"
							cx={mood === 'thinking' ? -5 : -8}
							cy={mood === 'thinking' ? -18 : -16}
							r="4"
						/>
						<circle
							class="eye"
							cx={mood === 'thinking' ? 10 : 8}
							cy={mood === 'thinking' ? -18 : -16}
							r="4"
						/>
					{/if}
				</g>
				{#if mood === 'grimace'}
					<rect class="mouth" x="-11" y="-5" width="22" height="8" rx="3" />
					<path class="teeth" d="M-11 -1H11M-5.5 -5V3M0 -5V3M5.5 -5V3" />
				{:else if mood === 'cheer'}
					<path class="mouth" d="M-7 -4H7a7 7 0 0 1 -14 0z" />
				{/if}
			{/if}
		</g>
	</g>
	{#if mood === 'cleaning'}
		<path
			class="puff"
			d="M-50 12q-6 -5 -2 -11M50 12q6 -5 2 -11M-58 18q-8 -4 -6 -12M58 18q8 -4 6 -12"
		/>
	{:else if mood === 'happy' || mood === 'cheer'}
		<path
			class="spark"
			d="M-36 -40l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3zM38 -46l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z"
		/>
	{:else if mood === 'grimace'}
		<path class="sweat" d="M33 -36q7 9 0 12q-7 -3 0 -12z" />
	{:else if mood === 'thinking'}
		<g class="thought">
			<circle cx="22" cy="-46" r="3" /><circle cx="31" cy="-54" r="4.5" /><circle
				cx="45"
				cy="-65"
				r="10"
			/>
		</g>
		<text x="45" y="-60" text-anchor="middle">?</text>
	{/if}
</g>

<style>
	.shadow {
		fill: var(--art-outline);
		opacity: 0.18;
	}
	.side {
		fill: var(--folder-second-back);
	}
	.top {
		fill: var(--folder-second-front);
	}
	.bumper {
		fill: var(--first-strong);
	}
	.dome {
		fill: var(--art-white);
		stroke: var(--robot-edge, none);
		stroke-width: 1.5;
	}
	.mouth {
		fill: var(--art-visor);
	}
	.grimace .mouth {
		fill: var(--art-white);
		stroke: var(--art-visor);
		stroke-width: 2;
	}
	.teeth {
		fill: none;
		stroke: var(--art-visor);
		stroke-width: 1.5;
	}
	.sweat {
		fill: var(--art-water);
	}
	.visor {
		fill: var(--art-visor);
	}
	.eye {
		fill: var(--art-lamp);
	}
	.eye-line,
	.brush,
	.stalk,
	.puff,
	.vent {
		fill: none;
		stroke-linecap: round;
		stroke-width: 3;
	}
	.eye-line {
		stroke: var(--art-lamp);
	}
	.brush,
	.stalk,
	.vent {
		stroke: var(--art-metal-dark);
	}
	.puff {
		stroke: var(--art-dust);
	}
	.lamp {
		fill: var(--first-strong);
	}
	.spark {
		fill: var(--art-lamp);
	}
	.thought {
		fill: var(--art-white);
	}
	text {
		fill: var(--art-outline);
		font-size: 16px;
		font-weight: 700;
	}
	.flat .lamp {
		fill: var(--art-metal-dark);
	}
	.flat .eye-line {
		stroke: var(--art-metal);
	}
	.flat .head {
		transform: rotate(7deg) translateY(3px);
	}

	@media (prefers-reduced-motion: no-preference) {
		:global([data-motion='full']) .cleaning .brush {
			animation: spin 500ms linear infinite;
		}
		:global([data-motion='full']) .cleaning .head {
			animation: shake 240ms ease-in-out infinite alternate;
		}
		:global([data-motion='full']) .happy .head {
			animation: hop 420ms var(--ease) infinite alternate;
		}
		:global([data-motion='full']) .cheer .arm > * {
			animation: wave 210ms ease-in-out infinite alternate;
		}
		:global([data-motion='full']) .cheer .left > * {
			animation-direction: alternate-reverse;
		}
	}

	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}
	@keyframes shake {
		from {
			transform: translateX(-1px);
		}
		to {
			transform: translateX(1px);
		}
	}
	@keyframes wave {
		from {
			rotate: -9deg;
		}
		to {
			rotate: 9deg;
		}
	}
	@keyframes hop {
		to {
			transform: translateY(-5px);
		}
	}
</style>
