<script lang="ts">
	import { CircleCheck } from '@lucide/svelte';
	import { toasts } from './toast.svelte';
</script>

<div class="toaster" role="status" aria-live="polite">
	{#each toasts.items as toast (toast.id)}
		<p class="toast"><CircleCheck size={18} aria-hidden="true" /> {toast.message}</p>
	{/each}
</div>

<style>
	.toaster {
		position: fixed;
		left: var(--space-4);
		bottom: var(--space-4);
		z-index: 40;
		display: grid;
		gap: var(--space-2);
	}

	.toast {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		padding: var(--space-2) var(--space-4);
		border-radius: var(--radius);
		background: var(--tip);
		color: var(--tip-ink);
		font-weight: 500;
		box-shadow: var(--shadow-overlay);
		animation: toast-in var(--dur-play) var(--spring);
	}

	@keyframes toast-in {
		from {
			opacity: 0;
			transform: translateY(calc(24px * var(--move))) scale(calc(1 - 0.06 * var(--move)));
		}
	}
</style>
