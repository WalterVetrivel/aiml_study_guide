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
		border: var(--border);
		background: var(--surface);
		color: var(--ink);
		font: inherit;
		font-size: var(--text-small);
		font-weight: 600;
		cursor: pointer;
	}

	.track {
		position: relative;
		width: 34px;
		height: 18px;
		border: var(--border-small);
		background: var(--paper);
	}

	.thumb {
		position: absolute;
		top: 1px;
		left: 1px;
		width: 12px;
		height: 12px;
		background: var(--ink);
		transition: transform var(--dur-press) var(--ease);
	}

	[aria-checked='true'] .track {
		background: var(--accent);
	}

	[aria-checked='true'] .thumb {
		transform: translateX(16px);
		background: var(--on-block);
	}

	.state {
		min-width: 2ch;
		font-variant-caps: all-small-caps;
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
