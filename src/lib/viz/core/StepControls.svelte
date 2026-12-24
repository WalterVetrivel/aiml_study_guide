<script lang="ts">
	import { StepBack, StepForward, RotateCcw, Play, Pause } from '@lucide/svelte';
	import type { Stepper, Step } from './stepper.svelte';
	import { settings } from '#lib/stores/settings.svelte';

	interface Props {
		stepper: Stepper<Step>;
		/** Offer Play only when steps are hidden until reached */
		allowPlay?: boolean;
	}

	let { stepper, allowPlay = true }: Props = $props();
</script>

<div class="stepcontrols">
	<div class="buttons" role="group" aria-label="Step controls">
		<button type="button" class="btn" onclick={stepper.prev} disabled={stepper.atStart}>
			<StepBack size={18} aria-hidden="true" /> Back
		</button>
		<button type="button" class="btn primary" onclick={stepper.next} disabled={stepper.atEnd}>
			<StepForward size={18} aria-hidden="true" /> Next
		</button>
		{#if allowPlay && !settings.reduceMotion}
			{#if stepper.playing}
				<button type="button" class="btn" onclick={stepper.pause}>
					<Pause size={18} aria-hidden="true" /> Pause
				</button>
			{:else}
				<button type="button" class="btn" onclick={stepper.play}>
					<Play size={18} aria-hidden="true" /> Play
				</button>
			{/if}
		{/if}
		<button type="button" class="btn" onclick={stepper.reset} disabled={stepper.atStart}>
			<RotateCcw size={18} aria-hidden="true" /> Reset
		</button>
	</div>
	<p class="count">Step {stepper.index + 1} of {stepper.total}</p>
	<p class="caption" aria-live="polite">{stepper.current?.caption}</p>
	<p class="keys">Tip: with the figure focused, use the left and right arrow keys.</p>
</div>

<style>
	.stepcontrols {
		display: grid;
		gap: var(--space-3);
	}

	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}

	.count {
		font-weight: 600;
		font-size: var(--text-small);
	}

	.caption {
		padding: var(--space-2) var(--space-3);
		border: var(--border-card);
		border-radius: var(--radius);
		background: var(--surface);
		min-height: 3.5em;
	}

	.keys {
		font-size: var(--text-small);
		color: var(--ink-muted);
	}
</style>
