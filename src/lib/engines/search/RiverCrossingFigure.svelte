<script lang="ts">
	/** The missionaries and cannibals solution, one crossing at a time. */
	import Figure from '#lib/viz/core/Figure.svelte';
	import StepControls from '#lib/viz/core/StepControls.svelte';
	import { Stepper, type Step } from '#lib/viz/core/stepper.svelte';
	import { crossingLoad, crossings, type LeftBank } from './problems/river';

	interface Crossing extends Step {
		left: LeftBank;
		right: LeftBank;
		who: string;
		way: string;
	}

	const steps: Crossing[] = crossings.map((left, i) => {
		const right = left.map((n, k) => (k === 2 ? 1 : 3) - n) as LeftBank;
		if (i === 0)
			return {
				left,
				right,
				who: '',
				way: '',
				caption: 'Everyone and the boat are on the left bank.'
			};
		const who = crossingLoad(crossings[i - 1], left);
		const way = left[2] ? 'left' : 'right';
		return { left, right, who, way, caption: `Crossing ${i}: ${who} to the ${way} bank.` };
	});

	const stepper = new Stepper<Crossing>(steps);
	const s = $derived(stepper.current);
	const show = (bank: LeftBank) => `(${bank.join(', ')})`;
	const people = [0, 1, 2];
</script>

{#snippet bank(name: string, [m, c]: LeftBank, x: number)}
	<g transform={`translate(${x},0)`}>
		<rect class="land" width="150" height="210" />
		<text class="title" x="75" y="26" text-anchor="middle">{name}</text>
		{#each people as i (i)}
			{#if i < m}
				<g transform={`translate(${33 + i * 42},75)`}>
					<circle class="m" r="17" /><text dy="0.35em" text-anchor="middle">M</text>
				</g>
			{/if}
			{#if i < c}
				<g transform={`translate(${33 + i * 42},135)`}>
					<rect class="c" x="-16" y="-16" width="32" height="32" />
					<text dy="0.35em" text-anchor="middle">C</text>
				</g>
			{/if}
		{/each}
	</g>
{/snippet}

<Figure
	title="Missionaries and cannibals"
	summary="M is a missionary (circle) and C is a cannibal (square). The numbers under each bank are missionaries, cannibals and boat."
	onkeydown={stepper.onkeydown}
>
	{#snippet visual()}
		<svg
			viewBox="0 0 480 250"
			role="img"
			aria-label={`${s.caption} Left bank ${show(s.left)}, right bank ${show(s.right)}.`}
		>
			<rect class="river" x="150" width="180" height="210" />
			{@render bank('Left bank', s.left, 0)}
			{@render bank('Right bank', s.right, 330)}
			<path
				class="boat"
				d="M-32,0 H32 L22,20 H-22 Z"
				transform={`translate(${s.left[2] ? 192 : 288},100)`}
			/>
			{#if s.way}
				<text class="load" x="240" y="60" text-anchor="middle">
					{s.way === 'left' ? '←' : '→'}
					{s.who}
				</text>
			{/if}
			<text class="state" x="75" y="236" text-anchor="middle">{show(s.left)}</text>
			<text class="state" x="405" y="236" text-anchor="middle">{show(s.right)}</text>
		</svg>
	{/snippet}
	{#snippet controls()}
		<StepControls {stepper} />
	{/snippet}
	{#snippet table()}
		<table>
			<thead><tr><th>Step</th><th>Who crosses</th><th>Left bank</th><th>Right bank</th></tr></thead>
			<tbody>
				{#each steps as step, i (i)}
					<tr>
						<td>{i || 'Start'}</td><td>{step.who ? `${step.who} to the ${step.way}` : 'Nobody'}</td>
						<td>{show(step.left)}</td><td>{show(step.right)}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	{/snippet}
</Figure>

<style>
	svg {
		display: block;
		width: 100%;
		max-width: 600px;
		height: auto;
		margin: 0 auto;
		font-family: var(--font-sans);
		font-size: 15px;
		font-weight: 600;
		fill: var(--ink);
	}

	.land {
		fill: var(--surface-muted);
	}

	.river {
		fill: var(--map-blue-tint);
	}

	.m {
		fill: var(--first-tint);
		stroke: var(--first-ink);
		stroke-width: 2;
	}

	.c {
		fill: var(--second-tint);
		stroke: var(--second-ink);
		stroke-width: 2;
	}

	.boat {
		fill: var(--surface);
		stroke: var(--ink);
		stroke-width: 2;
	}
</style>
