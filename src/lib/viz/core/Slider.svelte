<script lang="ts">
	interface Props {
		label: string;
		value: number;
		min: number;
		max: number;
		step?: number;
		format?: (v: number) => string;
	}

	let {
		label,
		value = $bindable(),
		min,
		max,
		step = 1,
		format = (v) => String(v)
	}: Props = $props();
	const uid = $props.id();
</script>

<div class="slider">
	<label for={uid}>
		<span>{label}</span>
		<output for={uid}>{format(value)}</output>
	</label>
	<input id={uid} type="range" {min} {max} {step} bind:value />
</div>

<style>
	.slider {
		display: grid;
		gap: var(--space-1);
	}

	label {
		display: flex;
		justify-content: space-between;
		font-weight: 600;
		font-size: var(--text-small);
	}

	output {
		font-variant-numeric: tabular-nums;
		padding: 0 var(--space-2);
		border: var(--border-card);
		border-radius: var(--radius);
		background: var(--surface);
	}

	input[type='range'] {
		width: 100%;
		accent-color: var(--second-ink);
		cursor: pointer;
		height: 28px;
	}
</style>
