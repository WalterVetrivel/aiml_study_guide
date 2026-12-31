<script lang="ts" generics="T extends string | number">
	/**
	 * A choice between a few options that are all on show. They are radio buttons,
	 * so the arrow keys move between them.
	 */
	import type { Component } from 'svelte';
	import type { Palette } from '#lib/stores/settings.svelte';
	import { marker } from './marker.svelte';
	import Swatch from './Swatch.svelte';

	interface Option {
		value: T;
		label: string;
		icon?: Component<{ size?: number; 'aria-hidden'?: 'true' }>;
		/** The class of a two-colour dot, instead of an icon */
		swatch?: Palette;
		disabled?: boolean;
	}

	interface Props {
		legend: string;
		options: Option[];
		value: T;
		/** Also gets the option that was used */
		onchange: (value: T, from: Element) => void;
		/** Show only the icons. The labels stay for screen readers and as tooltips. */
		compact?: boolean;
		large?: boolean;
		/** The dot or icon above the label, and all options of the same width */
		stacked?: boolean;
		/** As wide as its place, with all options of the same width */
		even?: boolean;
	}

	let {
		legend,
		options,
		value,
		onchange,
		compact = false,
		large = false,
		stacked = false,
		even = false
	}: Props = $props();
	const uid = $props.id();
</script>

<fieldset
	class:compact
	class:large
	class:stacked
	class:even
	{@attach marker('label:has(input:checked)', () => value)}
>
	<legend>{legend}</legend>
	{#each options as option (option.value)}
		<label title={compact ? option.label : undefined}>
			<input
				type="radio"
				name={uid}
				value={option.value}
				checked={option.value === value}
				disabled={option.disabled}
				onchange={(e) => onchange(option.value, e.currentTarget.parentElement!)}
			/>
			{#if option.swatch}<Swatch theme={option.swatch} />{/if}
			{#if option.icon}<option.icon size={18} aria-hidden="true" />{/if}
			<span class="text">{option.label}</span>
		</label>
	{/each}
</fieldset>

<style>
	fieldset {
		position: relative;
		display: inline-flex;
		flex-wrap: wrap;
		gap: 2px;
		min-width: 0;
		margin: 0;
		padding: 3px;
		border: var(--border-control);
		border-radius: var(--radius);
		background: var(--surface);
	}

	legend,
	.compact .text {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	label {
		position: relative;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 7px;
		min-width: 38px;
		min-height: 34px;
		padding: 0 11px;
		border-radius: var(--radius);
		font-size: var(--text-small);
		font-weight: 500;
		cursor: pointer;
		transition:
			color var(--dur-hover) var(--ease),
			background-color var(--dur-hover) var(--ease);
	}

	.large label {
		min-width: 58px;
		min-height: 44px;
		font-size: var(--text-body);
	}

	.stacked,
	.even {
		display: grid;
		grid-auto-columns: minmax(0, 1fr);
		grid-auto-flow: column;
		width: 100%;
	}

	.stacked label {
		flex-direction: column;
		gap: var(--space-1);
		padding: var(--space-2) 2px 6px;
	}

	/* The real input covers the option, so it takes clicks, taps and keys */
	input {
		position: absolute;
		inset: 0;
		z-index: 1;
		width: 100%;
		height: 100%;
		margin: 0;
		opacity: 0;
		cursor: pointer;
	}

	label:has(:disabled) {
		color: var(--ink-muted);
		text-decoration: line-through;
	}

	input:disabled {
		cursor: not-allowed;
	}

	label:not(:has(:checked, :disabled)):hover {
		background: var(--second-tint);
	}

	label:has(:checked) {
		background: var(--button-on);
		color: var(--on-strong);
	}

	fieldset:global([data-marker]) label:has(:checked) {
		background: none;
	}

	fieldset > :global(.marker) {
		border-radius: var(--radius);
		background: var(--button-on);
	}

	label:has(:focus-visible) {
		outline: 3px solid var(--second-ink);
		outline-offset: 2px;
	}

	@media (forced-colors: active) {
		label:has(:checked) {
			outline: 2px solid Highlight;
		}
	}
</style>
