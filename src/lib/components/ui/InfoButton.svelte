<script lang="ts">
	/** An info icon with a "Learn more" tooltip that opens a modal. */
	import type { Snippet } from 'svelte';
	import { Info } from '@lucide/svelte';
	import Modal from './Modal.svelte';

	interface Props {
		title: string;
		illustration?: Snippet;
		children: Snippet;
	}

	let { title, illustration, children }: Props = $props();
	let open = $state(false);
</script>

<span class="info">
	<button
		type="button"
		class="btn icon-only quiet"
		aria-label={`Learn more: ${title}`}
		onclick={() => (open = true)}
	>
		<Info size={18} aria-hidden="true" />
	</button>
	<span class="tip" aria-hidden="true">Learn more</span>
</span>
<Modal bind:open {title} {illustration}>{@render children()}</Modal>

<style>
	.info {
		position: relative;
		display: inline-flex;
		vertical-align: middle;
	}

	.info .btn {
		min-height: 36px;
		min-width: 36px;
		padding: var(--space-1);
		border-width: var(--border-thin);
	}

	.tip {
		position: absolute;
		left: 50%;
		bottom: calc(100% + 6px);
		translate: -50% 0;
		padding: 0 var(--space-2);
		border: var(--border-small);
		background: var(--ink);
		color: var(--paper);
		font-size: var(--text-small);
		font-weight: 600;
		white-space: nowrap;
		opacity: 0;
		pointer-events: none;
		transition: opacity var(--dur-tip) var(--ease);
	}

	.info:hover .tip,
	.info:focus-within .tip {
		opacity: 1;
	}
</style>
