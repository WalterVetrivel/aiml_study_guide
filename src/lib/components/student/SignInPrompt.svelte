<script lang="ts">
	/** On the quiz pages, for readers who are not signed in */
	import { LogIn, MonitorSmartphone } from '@lucide/svelte';
	import { session } from '#lib/stores/session.svelte';
</script>

{#if session.enabled && !session.user}
	<aside aria-label="Sign in">
		<MonitorSmartphone size={32} aria-hidden="true" />
		<p>
			<strong>Sign in to track your progress</strong> Your scores are kept on all your devices, and your
			teacher can see where you need help.
		</p>
		<button type="button" class="btn" onclick={() => session.open()}>
			<LogIn size={18} aria-hidden="true" /> Sign in with your college email
		</button>
	</aside>
{/if}

<style>
	aside {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-3) var(--space-4);
		padding: var(--space-4) var(--space-5);
		border-radius: var(--radius);
		background: var(--second-strong);
		color: var(--on-strong);
	}
	aside > :global(svg) {
		flex: none;
	}
	p {
		flex: 1 1 260px;
	}
	strong {
		display: block;
		font-family: var(--font-head);
		font-size: 1.125rem;
	}
	.btn:focus-visible {
		outline-color: var(--on-strong);
	}
	@media (max-width: 599px) {
		aside {
			padding: var(--space-4);
		}
		aside > :global(svg) {
			display: none;
		}
		.btn {
			width: 100%;
			justify-content: center;
		}
	}
</style>
