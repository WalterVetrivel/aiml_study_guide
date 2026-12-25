<script lang="ts">
	/** Bayes' rule with sliders: change the prior and the likelihoods and watch the posterior move. */
	import Figure from '#lib/viz/core/Figure.svelte';
	import Slider from '#lib/viz/core/Slider.svelte';
	import { bayesRule } from './bayesRule';

	let prior = $state(40);
	let likelihood = $state(50);
	let falseRate = $state(5);

	const r = $derived(bayesRule(prior / 100, likelihood / 100, falseRate / 100));
	const pct = (v: number) => `${v}%`;
	const d = (v: number) => v.toFixed(2);
	const bars = $derived([
		{ name: 'Prior: P(spam)', p: prior / 100 },
		{ name: 'Posterior: P(spam | offer)', p: r.posterior }
	]);
</script>

<Figure
	title="How evidence changes a belief"
	summary="The first bar is the belief before we see the word “offer”. The second bar is the belief after we see it."
>
	{#snippet visual()}
		<div class="bars">
			{#each bars as b, i (b.name)}
				<div>
					<p class="name"><span>{b.name}</span> <span>{d(b.p)}</span></p>
					<svg viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">
						<rect class="track" width="100" height="10" />
						<rect class="fill" class:post={i === 1} width={b.p * 100} height="10" />
					</svg>
				</div>
			{/each}
		</div>
	{/snippet}
	{#snippet controls()}
		<Slider label="Prior: P(spam)" bind:value={prior} min={1} max={99} format={pct} />
		<Slider
			label="Likelihood: P(offer | spam)"
			bind:value={likelihood}
			min={1}
			max={100}
			format={pct}
		/>
		<Slider label="P(offer | not spam)" bind:value={falseRate} min={0} max={100} format={pct} />
	{/snippet}
	{#snippet results()}
		<p>
			<strong>P(offer)</strong> = {d(likelihood / 100)} × {d(prior / 100)} + {d(falseRate / 100)} × {d(
				1 - prior / 100
			)} = {r.evidence.toFixed(3)}
		</p>
		<p>
			<strong>P(spam | offer)</strong> = {d(likelihood / 100)} × {d(prior / 100)} ÷ {r.evidence.toFixed(
				3
			)} = {d(r.posterior)}
		</p>
	{/snippet}
</Figure>

<style>
	.bars {
		display: grid;
		gap: var(--space-5);
	}

	.name {
		display: flex;
		justify-content: space-between;
		gap: var(--space-3);
		font-weight: 600;
		margin-bottom: var(--space-1);
	}

	svg {
		display: block;
		width: 100%;
		height: 2.5rem;
		border: var(--border-card);
		border-radius: var(--radius);
	}

	.track {
		fill: var(--surface-muted);
	}

	.fill {
		fill: var(--ink-muted);
	}

	.fill.post {
		fill: var(--series-1);
	}
</style>
