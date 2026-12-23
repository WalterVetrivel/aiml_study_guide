<script lang="ts">
	interface Props {
		label: string;
		value: string;
		options: { value: string; label: string }[];
	}

	let { label, value = $bindable(), options }: Props = $props();
	const uid = $props.id();
</script>

<div class="select">
	<label for={uid}>{label}</label>
	<select id={uid} bind:value>
		{#each options as option (option.value)}
			<option value={option.value}>{option.label}</option>
		{/each}
	</select>
</div>

<style>
	.select {
		display: grid;
		gap: var(--space-1);
	}

	label {
		font-weight: 600;
		font-size: var(--text-small);
	}

	select:hover {
		background: var(--first-tint);
	}

	select {
		width: 100%;
		min-width: 0;
		min-height: 44px;
		padding: var(--space-1) var(--space-2);
		border: var(--border-control);
		border-radius: var(--radius);
		background: var(--surface);
		color: var(--ink);
		font: inherit;
		cursor: pointer;
	}
</style>
