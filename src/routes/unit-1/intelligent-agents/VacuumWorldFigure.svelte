<script lang="ts">
	/**
	 * The two-square vacuum world. Set where the dirt is and where the agent
	 * starts, then step through the simple reflex agent. Each step shows the
	 * percept, the rule that fires, the action and the performance score.
	 */
	import Figure from '#lib/viz/core/Figure.svelte';
	import StepControls from '#lib/viz/core/StepControls.svelte';
	import Select from '#lib/viz/core/Select.svelte';
	import { Stepper, type Step } from '#lib/viz/core/stepper.svelte';

	type Square = 'A' | 'B';
	interface VStep extends Step {
		t: number;
		at: Square;
		dirt: Record<Square, boolean>;
		percept: string;
		rule: string;
		action: string;
		score: number;
		moves: number;
	}

	let start = $state<string>('A');
	let dirtA = $state<string>('yes');
	let dirtB = $state<string>('yes');
	let penalty = $state<string>('no');

	const T = 6;

	const steps = $derived.by((): VStep[] => {
		let at = start as Square;
		const dirt: Record<Square, boolean> = { A: dirtA === 'yes', B: dirtB === 'yes' };
		let score = 0;
		let moves = 0;
		const out: VStep[] = [
			{
				t: 0,
				at,
				dirt: { ...dirt },
				percept: '',
				rule: '',
				action: '',
				score,
				moves,
				caption: `Start: the agent is in ${at}. A is ${dirt.A ? 'dirty' : 'clean'}, B is ${dirt.B ? 'dirty' : 'clean'}.`
			}
		];
		for (let t = 1; t <= T; t++) {
			const percept = `[${at}, ${dirt[at] ? 'Dirty' : 'Clean'}]`;
			let rule: string;
			let action: string;
			if (dirt[at]) {
				rule = 'if status = Dirty then return Suck';
				action = 'Suck';
				dirt[at] = false;
			} else if (at === 'A') {
				rule = 'else if location = A then return Right';
				action = 'Right';
				at = 'B';
				moves++;
			} else {
				rule = 'else if location = B then return Left';
				action = 'Left';
				at = 'A';
				moves++;
			}
			const clean = (dirt.A ? 0 : 1) + (dirt.B ? 0 : 1);
			score += clean - (penalty === 'yes' && action !== 'Suck' ? 1 : 0);
			out.push({
				t,
				at,
				dirt: { ...dirt },
				percept,
				rule,
				action,
				score,
				moves,
				caption: `Time ${t}: percept ${percept}. Rule “${rule}” fires, so the action is ${action}. ${clean} clean square${clean === 1 ? '' : 's'} this step.`
			});
		}
		return out;
	});

	const stepper = new Stepper<VStep>([]);
	$effect(() => {
		stepper.setSteps(steps);
	});
	const s = $derived(stepper.current ?? steps[0]);
	const yesNo = [
		{ value: 'yes', label: 'Dirty' },
		{ value: 'no', label: 'Clean' }
	];
</script>

<Figure
	title="The vacuum-cleaner world"
	summary="Two squares, A and B. The agent perceives its location and whether that square is dirty. It can move Left, Right or Suck. The score gives +1 for each clean square at each time step."
	onkeydown={stepper.onkeydown}
>
	{#snippet visual()}
		<svg viewBox="0 0 400 170" role="img" aria-label={s?.caption ?? ''}>
			{#each ['A', 'B'] as sq, i (sq)}
				{@const x = 20 + i * 190}
				<rect class="square" {x} y="20" width="170" height="120" />
				<text class="sq-name" x={x + 12} y="44">{sq}</text>
				{#if s?.dirt[sq as Square]}
					<g class="dirt" aria-hidden="true">
						<circle cx={x + 120} cy="110" r="9" />
						<circle cx={x + 140} cy="118" r="6" />
						<circle cx={x + 104} cy="120" r="5" />
						<circle cx={x + 132} cy="98" r="4" />
					</g>
					<text class="state" x={x + 12} y="128">Dirty</text>
				{:else}
					<text class="state" x={x + 12} y="128">Clean</text>
				{/if}
				{#if s?.at === sq}
					<g class="robot" transform={`translate(${x + 70},80)`}>
						<circle r="26" />
						<rect x="-14" y="-6" width="28" height="12" />
						<circle class="eye" cx="-7" cy="-14" r="3" />
						<circle class="eye" cx="7" cy="-14" r="3" />
					</g>
				{/if}
			{/each}
			<text class="time" x="200" y="162" text-anchor="middle">
				Time {s?.t ?? 0}{s?.action ? `: ${s.action}` : ''}
			</text>
		</svg>
	{/snippet}

	{#snippet controls()}
		<Select
			label="Agent starts in"
			bind:value={start}
			options={[
				{ value: 'A', label: 'Square A' },
				{ value: 'B', label: 'Square B' }
			]}
		/>
		<Select label="Square A" bind:value={dirtA} options={yesNo} />
		<Select label="Square B" bind:value={dirtB} options={yesNo} />
		<Select
			label="Penalty per move"
			bind:value={penalty}
			options={[
				{ value: 'no', label: 'No penalty' },
				{ value: 'yes', label: '−1 for each move' }
			]}
		/>
		<StepControls {stepper} />
	{/snippet}

	{#snippet results()}
		<p>
			<strong>Percept:</strong>
			{s?.percept || 'none yet'}. <strong>Rule:</strong>
			{s?.rule || 'none yet'}. <strong>Score so far:</strong>
			{s?.score ?? 0} after {s?.t ?? 0} step{s?.t === 1 ? '' : 's'} ({s?.moves ?? 0} moves).
		</p>
		{#if penalty === 'yes' && (s?.t ?? 0) >= 3}
			<p>
				Once both squares are clean, this agent keeps moving and loses a point each time. With a
				move penalty, a rational agent would stop moving (do nothing) when it is sure both squares
				are clean.
			</p>
		{/if}
	{/snippet}

	{#snippet table()}
		<table>
			<thead>
				<tr><th>Time</th><th>Percept</th><th>Action</th><th>A</th><th>B</th><th>Score</th></tr>
			</thead>
			<tbody>
				{#each steps.slice(1) as r (r.t)}
					<tr>
						<td>{r.t}</td><td>{r.percept}</td><td>{r.action}</td><td>
							{r.dirt.A ? 'Dirty' : 'Clean'}
						</td><td>{r.dirt.B ? 'Dirty' : 'Clean'}</td><td>{r.score}</td>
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
		max-width: 520px;
		height: auto;
		margin: 0 auto;
		font-family: var(--font-sans);
	}

	.square {
		fill: var(--surface);
		stroke: var(--ink-muted);
		stroke-width: 2;
	}

	.sq-name {
		font-weight: 600;
		font-size: 20px;
		fill: var(--ink);
	}

	.state {
		font-size: 12px;
		font-weight: 600;
		fill: var(--ink);
	}

	.dirt circle {
		fill: var(--ink-muted);
	}

	.robot circle:not(.eye) {
		fill: var(--second-strong);
		stroke: var(--ink);
		stroke-width: 2;
	}

	.robot rect {
		fill: var(--ink);
	}

	.robot .eye {
		fill: var(--on-strong);
	}

	.time {
		font-size: 13px;
		font-weight: 600;
		fill: var(--ink);
	}
</style>
