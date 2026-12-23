<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		label: string;
		checked: boolean;
		onchange: () => void;
		icon?: Component;
		/** Hide the text label visually, so only the icon and track show (the label stays for screen readers and as a tooltip) */
		compact?: boolean;
	}

	let { label, checked, onchange, icon: Icon, compact = false }: Props = $props();
</script>

<button
	type="button"
	role="switch"
	aria-checked={checked}
	class="switch"
	class:compact
	onclick={onchange}
	title={label}
>
	{#if Icon}<Icon size={18} aria-hidden="true" />{/if}
	<span class="label">{label}</span>
	<span class="track" aria-hidden="true"><span class="thumb"></span></span>
	<span class="state" aria-hidden="true">{checked ? 'On' : 'Off'}</span>
</button>

<style>
	.switch {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		min-height: 40px;
		padding: var(--space-1) var(--space-2);
		border: var(--border-control);
		border-radius: var(--radius);
		background: var(--button);
		box-shadow: var(--shadow-button);
		color: var(--ink);
		font: inherit;
		font-size: var(--text-small);
		font-weight: 500;
		cursor: pointer;
	}

	.switch:hover {
		background: var(--button-hover);
		box-shadow: var(--shadow-button-hover);
	}

	.track {
		position: relative;
		width: 34px;
		height: 18px;
		border: var(--border-control);
		border-radius: 9px;
		background: var(--paper);
	}

	.thumb {
		position: absolute;
		top: 2px;
		left: 2px;
		width: 12px;
		height: 12px;
		border-radius: 50%;
		background: var(--ink-muted);
		transition: transform var(--dur-press) var(--ease);
	}

	[aria-checked='true'] .track {
		border-color: var(--button-on-edge);
		background: var(--second-strong);
	}

	[aria-checked='true'] .thumb {
		transform: translateX(16px);
		background: var(--on-strong);
	}

	.state {
		min-width: 2ch;
	}

	.compact .label,
	.compact .state {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0, 0, 0, 0);
	}
</style>
