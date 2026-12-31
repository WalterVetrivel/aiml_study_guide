<script lang="ts">
	/** “Hi” and the name of the reader, at the top of the side menu, with a button to change it */
	import { Pencil } from '@lucide/svelte';
	import { session } from '#lib/stores/session.svelte';
	import { student } from '#lib/stores/student.svelte';

	/** `onedit` runs before the dialog for the name opens */
	let { onedit }: { onedit?: () => void } = $props();

	function edit() {
		onedit?.();
		student.editing = true;
	}
</script>

<div class="greeting" class:waiting={!student.ready}>
	{#if student.name}
		<p title={student.name}>Hi, <span>{student.name}</span></p>
		<!-- The name of an account comes from the college -->
		{#if !session.user}<button
				type="button"
				class="btn quiet icon-only"
				aria-label="Change your name"
				title="Change your name"
				onclick={edit}
			>
				<Pencil size={16} aria-hidden="true" />
			</button>{/if}
	{:else}
		<button type="button" class="btn quiet ask" onclick={edit}>
			<Pencil size={16} aria-hidden="true" /> Tell Rob your name
		</button>
	{/if}
</div>

<style>
	.greeting {
		display: flex;
		flex: 1;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-2);
		min-width: 0;
		min-height: 44px;
	}

	.waiting {
		visibility: hidden;
	}

	p {
		min-width: 0;
		padding-left: 10px;
		overflow: hidden;
		font-family: var(--font-head);
		font-size: var(--text-sub);
		font-weight: 700;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	/* The colour of the section, like the titles */
	span {
		color: var(--accent-ink);
	}

	.ask {
		padding-inline: 10px;
	}
</style>
