<script lang="ts">
	/** AI, machine learning and deep learning as three nested boxes. */
	import Figure from '#lib/viz/core/Figure.svelte';
	import Select from '#lib/viz/core/Select.svelte';

	const fields = {
		ai: {
			name: 'Artificial intelligence',
			meaning: 'Machines that mimic human intelligence. They may use rules written by people.',
			examples: 'Expert systems, search algorithms, chess programs with fixed rules'
		},
		ml: {
			name: 'Machine learning',
			meaning: 'The part of AI that learns from data. It is inside AI.',
			examples: 'Decision trees, linear regression, spam filters'
		},
		dl: {
			name: 'Deep learning',
			meaning: 'The part of ML that uses neural networks with many layers. It is inside ML and AI.',
			examples: 'Image recognition, speech to text'
		}
	};
	type Field = keyof typeof fields;
	const keys = Object.keys(fields) as Field[];

	let chosen = $state('dl');
	const box = {
		ai: { x: 4, y: 4, w: 512, h: 292 },
		ml: { x: 60, y: 74, w: 400, h: 206 },
		dl: { x: 116, y: 144, w: 288, h: 120 }
	};
</script>

<Figure
	title="AI, ML and DL"
	summary="Each inner box is a part of the box around it. Choose a field to see its meaning and examples."
>
	{#snippet visual()}
		<svg
			viewBox="0 0 520 300"
			role="img"
			aria-label="Three nested boxes. Deep learning is inside machine learning, which is inside artificial intelligence."
		>
			{#each keys as k (k)}
				{@const b = box[k]}
				<rect class={k} class:on={k === chosen} x={b.x} y={b.y} width={b.w} height={b.h} rx="4" />
				<text class:light={k === 'dl'} x="260" y={b.y + 30}>{fields[k].name}</text>
			{/each}
			<text class="small" x="260" y="58">rule-based systems, search</text>
			<text class="small" x="260" y="128">decision trees, SVM, regression</text>
			<text class="small light" x="260" y="200">neural networks with</text>
			<text class="small light" x="260" y="222">many layers</text>
		</svg>
	{/snippet}
	{#snippet controls()}
		<Select
			label="Field"
			bind:value={chosen}
			options={keys.map((k) => ({ value: k, label: fields[k].name }))}
		/>
	{/snippet}
	{#snippet results()}
		<p aria-live="polite">
			<strong>{fields[chosen as Field].name}:</strong>
			{fields[chosen as Field].meaning}
			<strong>Examples:</strong>
			{fields[chosen as Field].examples}.
		</p>
	{/snippet}
</Figure>

<style>
	svg {
		display: block;
		width: 100%;
		max-width: 560px;
		height: auto;
		margin: 0 auto;
	}

	rect {
		stroke: var(--edge);
		stroke-width: 1.5;
	}

	.ai {
		fill: var(--first-tint);
	}

	.ml {
		fill: var(--second-tint);
	}

	.dl {
		fill: var(--second-strong);
	}

	rect.on {
		stroke: var(--ink);
		stroke-width: 4;
	}

	text {
		fill: var(--ink);
		font-size: 19px;
		font-weight: 600;
		text-anchor: middle;
	}

	.small {
		font-size: 15px;
		font-weight: 400;
	}

	.light {
		fill: var(--on-strong);
	}
</style>
