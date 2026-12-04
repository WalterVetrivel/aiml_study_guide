<script lang="ts">
	import InfoButton from '#lib/components/ui/InfoButton.svelte';
</script>

<div class="line">
	Info icons open a modal with more detail.
	<InfoButton title="How to read a search trace">
		{#snippet illustration()}
			<svg width="200" height="60" viewBox="0 0 200 60" aria-hidden="true">
				<rect
					x="4"
					y="10"
					width="40"
					height="40"
					fill="none"
					stroke="currentColor"
					stroke-width="3"
				/>
				<rect
					x="80"
					y="10"
					width="40"
					height="40"
					fill="none"
					stroke="currentColor"
					stroke-width="3"
				/>
				<rect
					x="156"
					y="10"
					width="40"
					height="40"
					fill="none"
					stroke="currentColor"
					stroke-width="3"
				/>
				<path d="M44 30 H80 M120 30 H156" stroke="currentColor" stroke-width="3" />
			</svg>
		{/snippet}
		<ol>
			<li>Read one row per step.</li>
			<li>The expanded node is removed from the frontier.</li>
			<li>Its children are added to the frontier.</li>
		</ol>
		<div class="example"><strong>Example</strong> Row 2: expand A, add B and C.</div>
	</InfoButton>
</div>

<style>
	.example {
		padding: var(--space-3);
		border: var(--border-small);
		background: var(--tint-example);
	}
</style>
