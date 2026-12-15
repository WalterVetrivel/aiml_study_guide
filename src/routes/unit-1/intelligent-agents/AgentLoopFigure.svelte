<script lang="ts">
	/**
	 * The agent and environment loop: percepts come in through sensors, the agent
	 * program picks an action, and actuators carry it out. Select an agent to see
	 * its sensors and actuators.
	 */
	import Figure from '#lib/viz/core/Figure.svelte';

	const agents = [
		{
			id: 'human',
			name: 'Human agent',
			sensors: 'Eyes, ears, nose, tongue, skin',
			actuators: 'Hands, legs, vocal tract',
			percept: 'Light, sound, smell, touch',
			action: 'Walking, picking up, speaking'
		},
		{
			id: 'robot',
			name: 'Robotic agent',
			sensors: 'Cameras, infrared range finders, bump sensors',
			actuators: 'Motors, wheels, grippers',
			percept: 'Images, distances to obstacles',
			action: 'Moving, turning, gripping'
		},
		{
			id: 'software',
			name: 'Software agent',
			sensors: 'Keystrokes, file contents, network packets',
			actuators: 'Writing files, displaying output, sending packets',
			percept: 'A new email arrives',
			action: 'Move the email to the spam folder'
		}
	];

	let selected = $state('robot');
	const a = $derived(agents.find((x) => x.id === selected)!);
</script>

<Figure
	title="An agent and its environment"
	summary="An agent perceives its environment through sensors and acts on it through actuators. The agent program, in the middle, maps what it has perceived to an action. Choose an agent to see its sensors and actuators."
>
	{#snippet visual()}
		<div class="picker" role="group" aria-label="Kind of agent">
			{#each agents as x (x.id)}
				<button
					type="button"
					class="choice"
					aria-pressed={selected === x.id}
					onclick={() => (selected = x.id)}
				>
					{x.name}
				</button>
			{/each}
		</div>
		<svg
			viewBox="0 0 600 250"
			role="img"
			aria-label={`${a.name}. Sensors: ${a.sensors}. Actuators: ${a.actuators}.`}
		>
			<defs>
				<marker
					id="loop-arrow"
					viewBox="0 0 10 10"
					refX="9"
					refY="5"
					markerWidth="7"
					markerHeight="7"
					orient="auto"
				>
					<path d="M0,0 L10,5 L0,10 z" class="head" />
				</marker>
			</defs>
			<rect class="agent" x="10" y="10" width="330" height="230" />
			<text class="region" x="24" y="226">{a.name}</text>
			<rect class="env" x="420" y="10" width="170" height="230" />
			<text class="region on" x="505" y="130" text-anchor="middle">Environment</text>

			<rect class="box io" x="180" y="30" width="140" height="44" />
			<text class="lbl light" x="250" y="57" text-anchor="middle">Sensors</text>
			<rect class="box" x="30" y="103" width="190" height="44" />
			<text class="lbl" x="125" y="124" text-anchor="middle">Agent program</text>
			<text class="sub" x="125" y="139" text-anchor="middle">percept sequence → action</text>
			<rect class="box io" x="180" y="176" width="140" height="44" />
			<text class="lbl light" x="250" y="203" text-anchor="middle">Actuators</text>

			<path class="edge" d="M420,52 L322,52" marker-end="url(#loop-arrow)" />
			<text class="edge-label" x="380" y="44" text-anchor="middle">percepts</text>
			<path class="edge" d="M180,52 L125,52 L125,101" marker-end="url(#loop-arrow)" />
			<path class="edge" d="M125,149 L125,198 L178,198" marker-end="url(#loop-arrow)" />
			<path class="edge" d="M320,198 L418,198" marker-end="url(#loop-arrow)" />
			<text class="edge-label" x="380" y="190" text-anchor="middle">actions</text>
		</svg>
	{/snippet}

	{#snippet results()}
		<dl aria-live="polite">
			<dt>Sensors</dt>
			<dd>{a.sensors}</dd>
			<dt>Actuators</dt>
			<dd>{a.actuators}</dd>
			<dt>Example percept</dt>
			<dd>{a.percept}</dd>
			<dt>Example action</dt>
			<dd>{a.action}</dd>
		</dl>
	{/snippet}

	{#snippet table()}
		<table>
			<thead><tr><th>Agent</th><th>Sensors</th><th>Actuators</th></tr></thead>
			<tbody>
				{#each agents as x (x.id)}
					<tr><td>{x.name}</td><td>{x.sensors}</td><td>{x.actuators}</td></tr>
				{/each}
			</tbody>
		</table>
	{/snippet}
</Figure>

<style>
	svg {
		display: block;
		width: 100%;
		max-width: 720px;
		height: auto;
		margin: 0 auto;
		font-family: var(--font-sans);
	}

	.agent {
		fill: none;
		stroke: var(--ink);
		stroke-width: 3;
	}

	.env {
		fill: var(--accent);
		stroke: var(--ink);
		stroke-width: 3;
	}

	.region {
		font-weight: 900;
		font-size: 14px;
		fill: var(--ink);
		text-transform: uppercase;
	}

	.region.on {
		fill: var(--on-block);
	}

	.box {
		fill: var(--surface-muted);
		stroke: var(--ink);
		stroke-width: 2.5;
	}

	.box.io {
		fill: var(--ink);
	}

	.lbl {
		font-size: 13px;
		font-weight: 800;
		fill: var(--ink);
	}

	.lbl.light {
		fill: var(--paper);
	}

	.sub {
		font-size: 11px;
		fill: var(--ink);
	}

	.edge {
		fill: none;
		stroke: var(--ink);
		stroke-width: 2;
	}

	.head {
		fill: var(--ink);
	}

	.edge-label {
		font-size: 11px;
		font-weight: 700;
		fill: var(--ink);
	}

	.picker {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
		margin-bottom: var(--space-4);
	}

	.choice {
		padding: var(--space-2) var(--space-3);
		border: var(--border);
		background: var(--surface);
		color: var(--ink);
		font: inherit;
		font-weight: 700;
		text-align: left;
		cursor: pointer;
	}

	.choice[aria-pressed='true'] {
		background: var(--accent);
		color: var(--on-block);
	}

	dl {
		display: grid;
		grid-template-columns: minmax(8rem, auto) minmax(0, 1fr);
		gap: var(--space-2) var(--space-4);
		margin: 0;
	}

	dt {
		font-weight: 800;
	}

	dd {
		margin: 0;
	}
</style>
