<script lang="ts">
	/** The pictures of the How to play guide */
	import House from '../art/House.svelte';
	import Pizza from '../art/Pizza.svelte';
	import StickFigure from '../art/StickFigure.svelte';

	let { scene }: { scene: number | 'win' | 'lose' } = $props();

	type Place = [number, number];
	const left: Place[] = [
		[50, 60],
		[110, 40],
		[60, 150],
		[130, 130]
	];
	const right: Place[] = [
		[270, 110],
		[340, 80],
		[290, 200],
		[355, 185]
	];
	const middle: Record<number, [Place, Place]> = {
		0: [
			[88, 95],
			[314, 144]
		],
		1: [
			[88, 95],
			[314, 144]
		],
		2: [
			[60, 150],
			[340, 80]
		],
		3: [
			[88, 95],
			[314, 144]
		]
	};
	const hubs = $derived(middle[typeof scene === 'number' ? scene : 0]);
</script>

{#snippet house([x, y]: Place, hub?: number)}
	<g transform={`translate(${x},${y}) scale(1.4)`}><House {hub} /></g>
{/snippet}
{#snippet pizza([x, y]: Place, letter: string)}
	<g transform={`translate(${x},${y}) scale(1.25)`}><Pizza {letter} /></g>
{/snippet}

{#if typeof scene === 'number'}
	<svg viewBox="0 0 400 250" aria-hidden="true" focusable="false">
		<rect class="ground" width="400" height="250" />
		<path class="road" d="M200 -10V260M-10 220H410" />
		{#if scene !== 2}
			{#each [left, right] as group, i (i)}
				{#each group as [x, y] (x)}
					<path class="line" d={`M${x} ${y}L${hubs[i][0]} ${hubs[i][1]}`} />
				{/each}
			{/each}
		{/if}
		{#if scene === 1}
			<path class="arrow" d="M168 210L112 122M112 144L110 119L133 131" />
			<g class="ghost">{@render pizza([172, 214], 'A')}</g>
		{/if}
		{#each left as place (place[0])}{@render house(place, scene === 2 ? undefined : 0)}{/each}
		{#each right as place (place[0])}{@render house(place, scene === 2 ? undefined : 1)}{/each}
		{#if scene === 2}
			{#each [left[2], right[1], left[1], right[2]] as [x, y], i (i)}
				<g transform={`translate(${x},${y})`} class={{ on: i < 2 }}>
					<circle class="place" r="17" /><text y="7" text-anchor="middle">{i + 1}</text>
				</g>
			{/each}
		{:else}
			{@render pizza(hubs[0], 'A')}{@render pizza(hubs[1], 'B')}
		{/if}
		{#if scene === 3}
			<g transform="translate(372,28) scale(1.4)"><House /></g>
			<g class="scooter" transform="translate(318,44) scale(1.5)">
				<path d="M-14 -4H2L7 -15H13M4 -4H15" /><circle cx="-10" r="4" /><circle cx="12" r="4" />
			</g>
			<text x="200" y="40" text-anchor="middle">1, 2, 3 …?</text>
		{/if}
	</svg>
{:else}
	<svg viewBox="0 0 400 150" aria-hidden="true" focusable="false">
		<rect class="ground" width="400" height="150" />
		<path class="road" d="M-10 132H410" />
		<g transform="translate(105,132) scale(1.05)">
			<StickFigure pose={scene === 'win' ? 'cheer' : 'caught'} />
		</g>
		<g transform="translate(205,84) scale(2)"><Pizza /></g>
		<g transform="translate(305,88) scale(3)"><House hub={scene === 'win' ? 0 : undefined} /></g>
		{#if scene === 'lose'}
			<circle class="alarm" cx="345" cy="48" r="17" /><path
				class="mark"
				d="M345 39V50M345 57V57.2"
			/>
		{/if}
	</svg>
{/if}

<style>
	.ground {
		fill: var(--art-ground);
	}
	.road {
		stroke: var(--art-metal);
		stroke-width: 14;
		opacity: 0.5;
	}
	.line {
		stroke: var(--ink);
		stroke-width: 2.5;
	}
	.arrow {
		fill: none;
		stroke: var(--first-ink);
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-width: 5;
	}
	.ghost {
		opacity: 0.45;
	}
	.place {
		fill: var(--surface);
		stroke: var(--ink);
		stroke-width: 2;
	}
	.on .place {
		fill: var(--first-strong);
	}
	text {
		fill: var(--ink);
		font-size: 22px;
		font-weight: 700;
	}
	.on text {
		fill: var(--on-strong);
	}
	.scooter {
		fill: var(--art-white);
		stroke: var(--ink);
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-width: 2.4;
	}
	.scooter path {
		fill: none;
	}
	.alarm {
		fill: var(--art-alarm);
	}
	.mark {
		stroke: var(--art-white);
		stroke-linecap: round;
		stroke-width: 5;
	}
</style>
