<script lang="ts">
	/** The error for each number of hubs, as the elbow method draws it */
	let { errors, best }: { errors: number[]; best: number } = $props();
	const x = (i: number) => 46 + i * 48;
	const y = (error: number) => 112 - (error / errors[0]) * 92;
</script>

<figure>
	<svg
		viewBox="0 0 310 142"
		role="img"
		aria-label={`The error for each number of hubs: ${errors.map((error, i) => `${i + 1}: ${Math.round(error)}`).join(', ')}. The curve bends at ${best}.`}
	>
		<path class="axis" d="M30 12V112H300" />
		<path
			class="curve"
			d={errors.map((error, i) => `${i ? 'L' : 'M'}${x(i)} ${y(error)}`).join('')}
		/>
		{#each errors as error, i (i)}
			<circle class={{ best: i + 1 === best }} cx={x(i)} cy={y(error)} r={i + 1 === best ? 7 : 4} />
			<text x={x(i)} y="128" text-anchor="middle">{i + 1}</text>
		{/each}
		<text x={x(best - 1) + 6} y={y(errors[best - 1]) - 14}>elbow</text>
	</svg>
	<figcaption>The error for 1 to {errors.length} hubs</figcaption>
</figure>

<style>
	figure {
		margin: 0;
		padding: var(--space-2) var(--space-3);
		border-radius: var(--radius);
		background: var(--surface-muted);
	}
	svg {
		display: block;
		width: 100%;
		max-height: 150px;
	}
	.axis,
	.curve {
		fill: none;
		stroke: var(--edge);
		stroke-width: 1.5;
	}
	.curve {
		stroke: var(--second-ink);
		stroke-width: 2.5;
	}
	circle {
		fill: var(--second-ink);
	}
	.best {
		fill: var(--first-ink);
	}
	text {
		fill: var(--ink);
		font-size: 13px;
		font-weight: 700;
	}
	figcaption {
		font-size: var(--text-small);
		text-align: center;
	}
</style>
