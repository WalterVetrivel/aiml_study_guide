<script lang="ts">
	/** Where the progress of the reader is kept */
	import { session } from '#lib/stores/session.svelte';
</script>

{#if session.isStudent}
	Saved in your account, so it is the same on all your devices. Your teachers can see it.
{:else}
	Your progress is saved in this browser only. It is not sent anywhere.
	{#if session.enabled && !session.user}
		<button type="button" onclick={() => session.open()}>
			Sign in to keep it on all your devices
		</button>
	{/if}
{/if}

<style>
	button {
		padding: 0;
		border: 0;
		background: none;
		color: var(--second-ink);
		font: inherit;
		font-weight: 500;
		text-decoration: underline;
		text-underline-offset: 3px;
		cursor: pointer;
	}
</style>
