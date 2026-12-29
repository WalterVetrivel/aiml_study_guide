<script lang="ts">
	/** Four buttons to move. The game listens for the arrow keys itself, with arrowKey(). */
	import type { Direction } from '../types';
	import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from '@lucide/svelte';

	interface Props {
		onmove: (direction: Direction) => void;
		/** Directions that can be used now. The others stay focusable. */
		open?: Direction[];
	}

	let { onmove, open = ['up', 'left', 'right', 'down'] }: Props = $props();
	const buttons = [
		{ way: 'up', label: 'Up', Icon: ArrowUp },
		{ way: 'left', label: 'Left', Icon: ArrowLeft },
		{ way: 'right', label: 'Right', Icon: ArrowRight },
		{ way: 'down', label: 'Down', Icon: ArrowDown }
	] as const;
</script>

<div class="pad" role="group" aria-label="Move">
	{#each buttons as { way, label, Icon } (way)}
		<button
			type="button"
			class={['btn', way]}
			aria-label={label}
			aria-disabled={!open.includes(way)}
			onclick={() => open.includes(way) && onmove(way)}
		>
			<Icon size={24} aria-hidden="true" />
		</button>
	{/each}
</div>

<style>
	.pad {
		display: grid;
		grid-template-areas: '. up .' 'left . right' '. down .';
		grid-template-columns: repeat(3, 52px);
		grid-template-rows: repeat(3, 52px);
		gap: 2px;
		touch-action: manipulation;
	}
	.btn {
		justify-content: center;
		width: 52px;
		height: 52px;
		padding: 0;
	}
	.up {
		grid-area: up;
	}
	.left {
		grid-area: left;
	}
	.right {
		grid-area: right;
	}
	.down {
		grid-area: down;
	}
</style>
