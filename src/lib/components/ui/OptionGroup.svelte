<script lang="ts" generics="T extends string | number">
	/**
	 * A choice between a few options that are all on show. They are radio buttons,
	 * so the arrow keys move between them.
	 */
	import type { Component } from 'svelte';
	import { marker } from './marker.svelte';
	import Swatch from './Swatch.svelte';

	interface Option {
		value: T;
		label: string;
		icon?: Component<{ size?: number; 'aria-hidden'?: 'true' }>;
		/** The class of a two-colour dot, instead of an icon */
		swatch?: 'sunset' | 'meadow';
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
	}

	let { legend, options, value, onchange, compact = false, large = false }: Props = $props();
	const uid = $props.id();
</script>

<fieldset class:compact class:large {@attach marker('label:has(input:checked)', () => value)}>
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
		border-radius: var(--radius-card);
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
		border-radius: var(--radius-small);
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
		border-radius: var(--radius-small);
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
