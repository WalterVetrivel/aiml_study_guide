<script lang="ts">
	/**
	 * The 4 × 3 gridworld. Planning methods (value and policy iteration) know the
	 * model; learning methods (Q-learning, SARSA) learn from trial runs. Each square
	 * shows its utility and an arrow for the action the policy chooses.
	 */
	import Figure from '#lib/viz/core/Figure.svelte';
	import StepControls from '#lib/viz/core/StepControls.svelte';
	import Select from '#lib/viz/core/Select.svelte';
	import Slider from '#lib/viz/core/Slider.svelte';
	import { Stepper, type Step } from '#lib/viz/core/stepper.svelte';
	import { mulberry32 } from '#lib/viz/core/random';
	import {
		key,
		policyIteration,
		standardGrid,
		tdControl,
		valueIteration,
		type Policy,
		type Utilities
	} from './gridworld';

	interface Props {
		title?: string;
		method?: 'value' | 'policy' | 'q-learning' | 'sarsa';
	}

	let { title = 'Gridworld: planning and learning', method: methodProp = 'value' }: Props =
		$props();
	// svelte-ignore state_referenced_locally
	let method = $state<string>(methodProp);
	let living = $state(-0.04);
	let gamma = $state(1);
	let intended = $state(0.8);
	let episodes = $state(500);
	let alpha = $state(0.1);
	let epsilon = $state(0.1);

	const grid = $derived(standardGrid({ livingReward: living, gamma, intended }));
	type View = Step & { U: Utilities; policy: Policy };
	const run = $derived.by((): View[] => {
		if (method === 'value') return valueIteration(grid, 1e-4, 100).steps;
		if (method === 'policy') return policyIteration(grid).steps;
		return tdControl(grid, method as 'q-learning', {
			episodes,
			alpha,
			epsilon,
			rand: mulberry32(7),
			every: Math.max(1, Math.floor(episodes / 40))
		}).steps;
	});
	const stepper = new Stepper<View>([]);
	$effect(() => {
		stepper.setSteps(run);
		stepper.index = run.length - 1;
	});
	const s = $derived(stepper.current ?? run[0]);
	const arrow: Record<string, string> = { Up: '↑', Down: '↓', Left: '←', Right: '→' };
	const rows = [3, 2, 1];
	const cols = [1, 2, 3, 4];
</script>

<Figure
	{title}
	summary="The agent starts at (1,1). +1 and −1 are terminal squares; (2,2) is a wall. Moves go the intended way with the chosen probability, and otherwise slip at right angles. Every other square gives the living reward."
	onkeydown={stepper.onkeydown}
>
	{#snippet visual()}
		<div class="world" role="img" aria-label={`Gridworld. ${s?.caption ?? ''}`}>
			{#each rows as r (r)}
				{#each cols as c (c)}
					{@const k = key(c, r)}
					{@const wall = grid.walls.includes(k)}
					{@const term = grid.terminals[k]}
					<div
						class="sq"
						class:wall
						class:plus={term > 0}
						class:minus={term < 0}
						class:start={k === grid.start}
					>
						{#if !wall}
							<span class="coord">({c},{r})</span>
							{#if term !== undefined}
								<span class="big">{term > 0 ? '+1' : '−1'}</span>
							{:else}
								<span class="big" aria-hidden="true">
									{s?.policy[k] ? arrow[s.policy[k]] : ''}
								</span>
								<span class="u">{s?.U[k]?.toFixed(3)}</span>
							{/if}
						{/if}
					</div>
				{/each}
			{/each}
		</div>
	{/snippet}
	{#snippet controls()}
		<Select
			label="Method"
			bind:value={method}
			options={[
				{ value: 'value', label: 'Value iteration (planning)' },
				{ value: 'policy', label: 'Policy iteration (planning)' },
				{ value: 'q-learning', label: 'Q-learning (learning)' },
				{ value: 'sarsa', label: 'SARSA (learning)' }
			]}
		/>
		<Slider label="Living reward R(s)" bind:value={living} min={-2} max={0.1} step={0.01} />
		<Slider label="Discount γ" bind:value={gamma} min={0.5} max={1} step={0.01} />
		<Slider label="Chance of intended move" bind:value={intended} min={0.4} max={1} step={0.05} />
		{#if method === 'q-learning' || method === 'sarsa'}
			<Slider label="Episodes" bind:value={episodes} min={50} max={5000} step={50} />
			<Slider label="Learning rate α" bind:value={alpha} min={0.01} max={1} step={0.01} />
			<Slider label="Exploration ε" bind:value={epsilon} min={0} max={0.5} step={0.01} />
		{/if}
		<StepControls {stepper} />
	{/snippet}
	{#snippet table()}
		<table>
			<thead><tr><th>Square</th><th>Utility</th><th>Action</th></tr></thead>
			<tbody>
				{#each Object.keys(s?.U ?? {}) as k (k)}
					<tr><td>({k})</td><td>{s?.U[k].toFixed(3)}</td><td>{s?.policy[k] ?? 'terminal'}</td></tr>
				{/each}
			</tbody>
		</table>
	{/snippet}
</Figure>

<style>
	.world {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 4px;
		width: min(100%, 520px);
		margin: 0 auto;
	}

	.sq {
		position: relative;
		display: grid;
		place-items: center;
		aspect-ratio: 1.2;
		border: var(--border-card);
		border-radius: var(--radius);
		background: var(--surface);
		padding: var(--space-1);
	}

	.sq.wall {
		border-color: var(--edge);
		background: var(--edge);
	}

	.sq.plus {
		border-color: var(--first-strong);
		background: var(--first-strong);
		color: var(--on-strong);
	}

	.sq.minus {
		border: 2px solid var(--incorrect);
		background: var(--incorrect-tint);
	}

	.sq.start {
		border: 3px solid var(--second-ink);
	}

	.coord {
		position: absolute;
		top: 4px;
		left: 6px;
		font-size: 11px;
		font-weight: 600;
	}

	.big {
		font-size: 30px;
		font-weight: 600;
		line-height: 1;
	}

	.u {
		font-size: var(--text-small);
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}
</style>
