<script lang="ts">
	/**
	 * A Bayesian network you can query. Set evidence on any node, pick the query
	 * variable and an inference method. Exact methods give the true posterior;
	 * sampling methods show their estimate settling as the number of samples grows.
	 */
	import Figure from '#lib/viz/core/Figure.svelte';
	import Select from '#lib/viz/core/Select.svelte';
	import Slider from '#lib/viz/core/Slider.svelte';
	import Chart from '#lib/viz/charts/Chart.svelte';
	import Line from '#lib/viz/charts/Line.svelte';
	import type { ChartContext } from '#lib/viz/charts/types';
	import { mulberry32 } from '#lib/viz/core/random';
	import {
		beliefPropagation,
		burglary,
		eliminationAsk,
		enumerationAsk,
		fever,
		gibbsSampling,
		likelihoodWeighting,
		rejectionSampling,
		sprinkler,
		type BayesNet,
		type Evidence
	} from './network';

	type NetworkName = 'burglary' | 'sprinkler' | 'fever';

	/** Each network with the query and evidence it starts with */
	const networks: Record<
		NetworkName,
		{ net: BayesNet; name: string; query: string; evidence: Record<string, string> }
	> = {
		burglary: {
			net: burglary,
			name: 'Burglary alarm',
			query: 'B',
			evidence: { J: 'true', M: 'true' }
		},
		sprinkler: {
			net: sprinkler,
			name: 'Sprinkler',
			query: 'R',
			evidence: { S: 'true', W: 'true' }
		},
		fever: { net: fever, name: 'Weather and fever', query: 'F', evidence: { W: 'false' } }
	};

	interface Props {
		title?: string;
		network?: NetworkName;
		/** Query variable at the start */
		query?: string;
		/** Inference method chosen at the start; see the Method menu for the values */
		method?: string;
		/** Evidence set at the start for `network`, for example { J: 'true' } */
		evidence?: Record<string, string>;
	}

	let {
		title = 'Inference in a Bayesian network',
		network: netProp = 'burglary',
		method: methodProp = 'enumeration',
		evidence: evidenceProp,
		query: queryProp
	}: Props = $props();

	// svelte-ignore state_referenced_locally
	let netName = $state<NetworkName>(netProp);
	const net = $derived(networks[netName].net);
	// svelte-ignore state_referenced_locally
	let evidenceState = $state<Record<string, string>>({
		...(evidenceProp ?? networks[netProp].evidence)
	});
	// svelte-ignore state_referenced_locally
	let query = $state(queryProp ?? networks[netProp].query);
	// svelte-ignore state_referenced_locally
	let method = $state(methodProp);
	let samples = $state(1000);

	$effect(() => {
		// Reset choices when the network changes
		evidenceState = { ...networks[netName].evidence };
		query = networks[netName].query;
		if (evidenceProp && netName === netProp) evidenceState = { ...evidenceProp };
		if (queryProp && netName === netProp) query = queryProp;
	});

	const evidence = $derived(
		Object.fromEntries<boolean>(
			Object.entries(evidenceState)
				.filter(([k, v]) => v !== 'unknown' && k !== query)
				.map(([k, v]) => [k, v === 'true'])
		) satisfies Evidence
	);
	const exact = $derived(enumerationAsk(net, query, evidence).dist);
	const ve = $derived(eliminationAsk(net, query, evidence));
	const estimate = $derived.by(() => {
		const rand = mulberry32(42);
		if (method === 'rejection') return rejectionSampling(net, query, evidence, samples, rand);
		if (method === 'likelihood') return likelihoodWeighting(net, query, evidence, samples, rand);
		if (method === 'gibbs') return gibbsSampling(net, query, evidence, samples, rand);
		return null;
	});
	const answer = $derived(
		method === 'elimination'
			? ve.dist
			: method === 'propagation'
				? beliefPropagation(net, query, evidence)
				: estimate
					? estimate.dist
					: exact
	);
	const sampling = $derived(estimate !== null);
	const fmt = (p: number) => (Number.isNaN(p) ? 'no samples kept' : p.toFixed(4));
	const top = $derived(Math.min(...net.nodes.map((n) => n.y ?? 0)) - 50);
	const bottom = $derived(Math.max(...net.nodes.map((n) => n.y ?? 0)) + 80);
	const label = (name: string) => net.nodes.find((n) => n.name === name)?.label ?? name;
	const historyPoints = $derived(
		estimate
			? estimate.history.map((y, i) => ({ x: i + 1, y })).filter((p) => !Number.isNaN(p.y))
			: []
	);

	const cptRows = (parents: string[]) =>
		Array.from({ length: 2 ** parents.length }, (_, i) =>
			parents.map((_, k) => (((i >> (parents.length - 1 - k)) & 1) === 0 ? 'T' : 'F')).join('')
		);
</script>

<Figure
	{title}
	summary={`Each arrow points from a cause to an effect. Each node has a conditional probability table giving P(node = true) for every combination of its parents. The query is P(${label(query)} | evidence).`}
>
	{#snippet visual()}
		<svg
			class="net"
			viewBox={`0 ${top} 420 ${bottom - top}`}
			role="img"
			aria-label={`Bayesian network with nodes ${net.nodes.map((n) => n.label).join(', ')}`}
		>
			<defs>
				<marker
					id="bn-arrow"
					viewBox="0 0 10 10"
					refX="10"
					refY="5"
					markerWidth="7"
					markerHeight="7"
					orient="auto"
				>
					<path d="M0,0 L10,5 L0,10 z" class="head" />
				</marker>
			</defs>
			{#each net.nodes as n (n.name)}
				{#each n.parents as p (p)}
					{@const a = net.nodes.find((x) => x.name === p)!}
					{@const dx = n.x! - a.x!}
					{@const dy = n.y! - a.y!}
					{@const len = Math.hypot(dx, dy)}
					<line
						class="arc"
						x1={a.x! + (dx / len) * 30}
						y1={a.y! + (dy / len) * 30}
						x2={n.x! - (dx / len) * 32}
						y2={n.y! - (dy / len) * 32}
						marker-end="url(#bn-arrow)"
					/>
				{/each}
			{/each}
			{#each net.nodes as n (n.name)}
				{@const ev = evidence[n.name]}
				<g
					class="bn-node"
					class:query={n.name === query}
					class:observed={ev !== undefined}
					transform={`translate(${n.x},${n.y})`}
				>
					<circle r="28" />
					<text class="nm" dy="0.35em" text-anchor="middle">{n.name}</text>
					<text class="lb halo" y="44" text-anchor="middle">
						{n.label}{ev !== undefined
							? ` = ${ev ? 'true' : 'false'}`
							: n.name === query
								? ' ?'
								: ''}
					</text>
				</g>
			{/each}
		</svg>
		<div class="cpts">
			{#each net.nodes as n (n.name)}
				<table class="cpt">
					<caption>
						P({n.name} = true{n.parents.length ? ` | ${n.parents.join(', ')}` : ''})
					</caption>
					{#if n.parents.length}
						<thead>
							<tr>
								{#each n.parents as p (p)}<th>{p}</th>{/each}<th>P</th>
							</tr>
						</thead>
					{/if}
					<tbody>
						{#each cptRows(n.parents) as key (key)}
							<tr>
								{#each [...key] as c, i (i)}<td>{c}</td>{/each}<td>{n.cpt[key]}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			{/each}
		</div>
		{#if sampling && historyPoints.length}
			<p class="chart-title">Estimate of P({query} = true | evidence) as samples are added</p>
			<Chart
				label="Sampling estimate against number of samples"
				xDomain={[1, samples]}
				yDomain={[0, 1]}
				xLabel="Samples"
				yLabel="Estimate"
				height={220}
			>
				{#snippet children(ctx: ChartContext)}
					<Line
						{ctx}
						points={[
							{ x: 1, y: exact[0] },
							{ x: samples, y: exact[0] }
						]}
						reference
					/>
					<Line {ctx} points={historyPoints} series={0} />
				{/snippet}
			</Chart>
			<p class="note">The dashed line is the exact answer.</p>
		{/if}
	{/snippet}
	{#snippet controls()}
		<Select
			label="Network"
			bind:value={netName}
			options={Object.entries(networks).map(([value, { name }]) => ({ value, label: name }))}
		/>
		<Select
			label="Query variable"
			bind:value={query}
			options={net.nodes.map((n) => ({ value: n.name, label: `${n.name}: ${n.label}` }))}
		/>
		<fieldset class="evidence">
			<legend>Evidence</legend>
			{#each net.nodes.filter((n) => n.name !== query) as n (n.name)}
				<Select
					label={`${n.name}: ${n.label}`}
					bind:value={
						() => evidenceState[n.name] ?? 'unknown',
						(v) => (evidenceState = { ...evidenceState, [n.name]: v })
					}
					options={[
						{ value: 'unknown', label: 'Not observed' },
						{ value: 'true', label: 'true' },
						{ value: 'false', label: 'false' }
					]}
				/>
			{/each}
		</fieldset>
		<Select
			label="Method"
			bind:value={method}
			options={[
				{ value: 'enumeration', label: 'Exact: enumeration' },
				{ value: 'elimination', label: 'Exact: variable elimination' },
				{ value: 'propagation', label: 'Exact: belief propagation' },
				{ value: 'rejection', label: 'Approximate: rejection sampling' },
				{ value: 'likelihood', label: 'Approximate: likelihood weighting' },
				{ value: 'gibbs', label: 'Approximate: Gibbs sampling (MCMC)' }
			]}
		/>
		{#if sampling}
			<Slider label="Number of samples" bind:value={samples} min={100} max={10000} step={100} />
		{/if}
	{/snippet}
	{#snippet results()}
		<p>
			<strong>P({query} = true | evidence):</strong>
			{fmt(answer[0])}.
			{#if sampling}<strong>Exact:</strong>
				{fmt(exact[0])}.
				{#if method === 'rejection' && estimate}<strong>Samples kept:</strong>
					{estimate.used} of {estimate.total}.{/if}{/if}
		</p>
		{#if method === 'elimination'}
			<ol class="trace">
				{#each ve.trace as line, i (i)}<li>{line}</li>{/each}
			</ol>
		{/if}
	{/snippet}
</Figure>

<style>
	.net {
		display: block;
		width: 100%;
		max-width: 520px;
		height: auto;
		margin: 0 auto;
		font-family: var(--font-sans);
	}

	.arc {
		stroke: var(--ink-muted);
		stroke-width: 2;
	}

	.head {
		fill: var(--ink-muted);
	}

	.bn-node circle {
		fill: var(--surface);
		stroke: var(--ink-muted);
		stroke-width: 2;
	}

	.bn-node.observed circle {
		fill: var(--first-tint);
		stroke: var(--first-ink);
		stroke-width: 2;
	}

	.bn-node.query circle {
		fill: var(--second-strong);
		stroke: var(--ink);
		stroke-width: 4;
	}

	.nm {
		font-weight: 600;
		font-size: 18px;
		fill: var(--ink);
	}

	.bn-node.query .nm {
		fill: var(--on-strong);
	}

	.lb {
		font-size: 12px;
		font-weight: 600;
	}

	.cpts {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: var(--space-3);
		margin-top: var(--space-3);
	}

	.cpt {
		border-collapse: collapse;
		font-size: var(--text-small);
		background: var(--surface);
	}

	.cpt caption {
		font-weight: 600;
		text-align: left;
		padding-bottom: 2px;
		white-space: nowrap;
	}

	.cpt th,
	.cpt td {
		border: var(--border-small);
		padding: 1px 8px;
		text-align: center;
	}

	.evidence {
		display: grid;
		gap: var(--space-2);
		border: var(--border-card);
		border-radius: var(--radius);
		padding: var(--space-2) var(--space-3) var(--space-3);
		margin: 0;
	}

	legend {
		font-weight: 600;
		font-size: var(--text-small);
		padding: 0 var(--space-1);
	}

	.chart-title {
		margin-top: var(--space-4);
		font-weight: 600;
		font-size: var(--text-small);
	}

	.note {
		font-size: var(--text-small);
		color: var(--ink-muted);
	}

	.trace {
		margin: var(--space-2) 0 0;
		font-size: var(--text-small);
	}
</style>
