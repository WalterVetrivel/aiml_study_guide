<script lang="ts">
	/**
	 * The map of Australia as a constraint graph, coloured one step at a time.
	 * The small squares show the colours still in the domain of each region.
	 */
	import Figure from '#lib/viz/core/Figure.svelte';
	import StepControls from '#lib/viz/core/StepControls.svelte';
	import { Stepper } from '#lib/viz/core/stepper.svelte';
	import { australia, australiaLayout } from './csp';
	import type { MapStep } from './mapSteps';

	let { title, steps }: { title: string; steps: MapStep[] } = $props();

	const map = australia();
	const edges = map.variables.flatMap((a) =>
		map.neighbours[a].filter((b) => a < b).map((b) => [a, b])
	);
	const colours = ['red', 'green', 'blue'];
	const code: Record<string, string> = { red: 'R', green: 'G', blue: 'B' };

	const stepper = new Stepper<MapStep>([]);
	$effect(() => {
		stepper.setSteps(steps);
	});
	const s = $derived(stepper.current ?? steps[0]);
	const left = (step: MapStep, region: string) =>
		step.domains[region].map((c) => code[c]).join(' ') || 'empty';
</script>

<Figure
	{title}
	summary="Each circle is a region, and each line joins two regions that share a border. The squares show the colours that are still possible: R is red, G is green and B is blue."
	onkeydown={stepper.onkeydown}
>
	{#snippet visual()}
		<svg
			viewBox="40 40 360 380"
			role="img"
			aria-label={`Constraint graph. ${s.caption} ${map.variables
				.map((v) => `${v}: ${s.assignment[v] ?? `can be ${left(s, v)}`}`)
				.join(', ')}.`}
		>
			{#each edges as [a, b] (a + b)}
				{@const p = australiaLayout[a]}
				{@const q = australiaLayout[b]}
				<line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} />
			{/each}
			{#each map.variables as v (v)}
				{@const [x, y] = australiaLayout[v]}
				<g
					class="region {s.assignment[v] ?? ''}"
					class:current={s.current === v}
					class:empty={s.domains[v].length === 0}
					transform={`translate(${x},${y})`}
				>
					<circle r="24" />
					<text class="name" dy="0.35em" text-anchor="middle">{v}</text>
					{#if s.assignment[v] === undefined}
						{#each colours as c, i (c)}
							<g
								class="chip {c}"
								class:gone={!s.domains[v].includes(c)}
								transform={`translate(${(i - 1) * 20},35)`}
							>
								<rect x="-8" y="-8" width="16" height="16" />
								<text dy="0.35em" text-anchor="middle">{code[c]}</text>
							</g>
						{/each}
					{/if}
				</g>
			{/each}
		</svg>
	{/snippet}

	{#snippet controls()}
		<StepControls {stepper} />
	{/snippet}

	{#snippet table()}
		<table>
			<thead>
				<tr>
					<th>Step</th>
					{#each map.variables as v (v)}<th>{v}</th>{/each}
				</tr>
			</thead>
			<tbody>
				{#each steps as step, i (i)}
					<tr>
						<td>{i + 1}</td>
						{#each map.variables as v (v)}<td>{step.assignment[v] ?? left(step, v)}</td>{/each}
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
		max-width: 480px;
		height: auto;
		margin: 0 auto;
		font-family: var(--font-sans);
	}

	line {
		stroke: var(--ink-muted);
		stroke-width: 2;
	}

	circle {
		fill: var(--surface);
		stroke: var(--ink-muted);
		stroke-width: 2;
	}

	.name {
		font-size: 14px;
		font-weight: 600;
		fill: var(--ink);
	}

	.red > circle,
	.chip.red rect {
		fill: var(--map-red-tint);
		stroke: var(--map-red-ink);
	}

	.green > circle,
	.chip.green rect {
		fill: var(--map-green-tint);
		stroke: var(--map-green-ink);
	}

	.blue > circle,
	.chip.blue rect {
		fill: var(--map-blue-tint);
		stroke: var(--map-blue-ink);
	}

	.current > circle {
		stroke: var(--ink);
		stroke-width: 4;
	}

	.empty > circle {
		fill: var(--incorrect-tint);
		stroke: var(--incorrect);
		stroke-dasharray: 6 4;
	}

	.chip rect {
		stroke-width: 1.5;
	}

	.chip text {
		font-size: 11px;
		font-weight: 600;
		fill: var(--ink);
	}

	.chip.gone rect {
		fill: var(--surface);
		stroke: var(--ink-muted);
		stroke-dasharray: 3 2;
	}

	.chip.gone text {
		fill: var(--ink-muted);
		text-decoration: line-through;
	}
</style>
