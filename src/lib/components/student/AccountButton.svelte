<script lang="ts">
	/** At the end of the top bar: a sign-in button, or the name of the reader with a small menu */
	import { Check, ChevronDown, CloudOff, CloudUpload, LogIn, LogOut, Trophy } from '@lucide/svelte';
	import { href } from '#lib/paths';
	import { batchName } from '#lib/account/college';
	import { session } from '#lib/stores/session.svelte';
	import { sync } from '#lib/stores/sync.svelte';
	import { toasts } from '#lib/components/ui/toast.svelte';

	let open = $state(false);
	let root: HTMLElement | undefined = $state();
	let button: HTMLButtonElement | undefined = $state();
	const user = $derived(session.user);
	const first = $derived(user?.name.split(' ')[0]);

	async function out() {
		if (session.leaving) return;
		const student = !session.user?.teacher;
		const done = await session.signOut();
		open = false;
		if (!done) return;
		toasts.show(
			student ? 'You are signed out. Your progress is in your account.' : 'You are signed out.'
		);
	}
</script>

<svelte:window
	onclick={(e: MouseEvent) => {
		if (open && !root?.contains(e.target as Node)) open = false;
	}}
	onkeydown={(e: KeyboardEvent) => {
		if (open && e.key === 'Escape') {
			open = false;
			button?.focus();
		}
	}}
/>

<div class="account" bind:this={root} class:waiting={!session.ready}>
	{#if user}
		<button
			type="button"
			class="btn quiet me"
			aria-expanded={open}
			aria-controls="account-menu"
			bind:this={button}
			onclick={() => (open = !open)}
		>
			<span class="face" aria-hidden="true">{user.name[0]}</span>
			<span class="hi">Hi, {first}</span>
			<ChevronDown size={16} aria-hidden="true" />
		</button>
		{#if open}
			<div class="menu" id="account-menu">
				<p>
					<strong>{user.name}</strong><span>{user.email}</span>
					<span>
						{user.place
							? `${user.place.dept} ${user.place.section}, batch ${batchName(user.place.batch)}`
							: 'Teacher'}
					</span>
				</p>
				{#if session.isStudent}
					<p class="state" role="status">
						{#if sync.waiting !== 'scores'}
							<Check size={16} aria-hidden="true" /> Your progress is saved in your account.
						{:else if sync.failed}
							<CloudOff size={16} aria-hidden="true" /> Saved in this browser. We will send it when we
							can.
						{:else}
							<CloudUpload size={16} aria-hidden="true" /> Saving your progress…
						{/if}
					</p>
				{/if}
				<a href={href('/progress')} onclick={() => (open = false)}>
					<Trophy size={18} aria-hidden="true" /> Your progress
				</a>
				<button type="button" onclick={out}>
					<LogOut size={18} aria-hidden="true" />
					{session.leaving ? 'Saving your progress…' : 'Sign out'}
				</button>
			</div>
		{/if}
	{:else}
		<button type="button" class="btn primary" onclick={() => session.open()}>
			<LogIn size={18} aria-hidden="true" /> Sign in
		</button>
	{/if}
</div>

<style>
	.account {
		position: relative;
		flex: none;
	}
	.waiting {
		visibility: hidden;
	}
	.btn {
		white-space: nowrap;
	}
	.me {
		padding-inline: 6px 10px;
	}
	.hi {
		max-width: 9em;
		overflow: hidden;
		text-overflow: ellipsis;
		font-weight: 700;
	}
	.face {
		display: grid;
		place-items: center;
		width: 32px;
		height: 32px;
		border-radius: 50%;
		background: var(--second-strong);
		color: var(--on-strong);
		font-weight: 700;
	}
	.menu {
		position: absolute;
		right: 0;
		top: calc(100% + 6px);
		z-index: 40;
		width: 270px;
		padding: var(--space-2);
		border: var(--border);
		border-radius: var(--radius);
		background: var(--surface);
		box-shadow: var(--shadow-overlay);
	}
	.menu p {
		display: grid;
		padding: var(--space-2) var(--space-3) var(--space-3);
		margin-bottom: var(--space-2);
		border-bottom: var(--border);
		overflow-wrap: anywhere;
	}
	.menu p span {
		color: var(--ink-muted);
		font-size: var(--text-small);
	}
	.menu .state {
		grid-template-columns: 16px 1fr;
		gap: var(--space-2);
		align-items: start;
		color: var(--ink-muted);
		font-size: var(--text-small);
		line-height: 1.35;
	}
	.menu a,
	.menu button {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		width: 100%;
		min-height: 44px;
		padding: 0 var(--space-3);
		border: 0;
		border-radius: var(--radius);
		background: none;
		color: var(--ink);
		font: inherit;
		font-weight: 500;
		text-decoration: none;
		cursor: pointer;
	}
	.menu a:hover,
	.menu button:hover {
		background: var(--second-tint);
	}
	@media (max-width: 599px) {
		.hi {
			max-width: 5em;
		}
		.me > :global(.lucide-icon) {
			display: none;
		}
	}
	/* Still the name of the button for screen readers */
	@media (max-width: 379px) {
		.hi {
			position: absolute;
			width: 1px;
			clip-path: inset(50%);
		}
	}
</style>
