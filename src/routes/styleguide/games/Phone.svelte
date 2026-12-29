<script lang="ts">
	/** A sketch of a game on a phone: the title, what runs out, the picture and the controls */
	import type { Snippet } from 'svelte';
	import { Pause } from '@lucide/svelte';

	interface Props {
		title: string;
		level: string;
		meters: Snippet;
		scene: Snippet;
		children: Snippet;
	}

	let { title, level, meters, scene, children }: Props = $props();
</script>

<figure class="phone">
	<figcaption>
		<strong>{title}</strong><span>{level}</span><Pause size={18} aria-hidden="true" />
	</figcaption>
	<div class="meters">{@render meters()}</div>
	<div class="scene">{@render scene()}</div>
	<div class="controls">{@render children()}</div>
</figure>

<style>
	.phone {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
		box-sizing: border-box;
		width: 100%;
		max-width: 360px;
		min-height: 640px;
		margin: 0;
		padding: var(--space-3);
		border: var(--border-control);
		border-radius: var(--radius);
		background: var(--surface);
	}
	figcaption {
		display: flex;
		gap: var(--space-2);
		align-items: baseline;
		margin: 0;
		text-align: left;
	}
	figcaption span {
		flex: 1;
		color: var(--ink-muted);
		font-size: var(--text-small);
	}
	.meters {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--space-3);
	}
	.controls {
		display: grid;
		gap: var(--space-3);
		margin-top: auto;
	}
</style>
