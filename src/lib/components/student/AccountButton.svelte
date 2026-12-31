<script lang="ts">
	/** At the end of the top bar: a sign-in button, or the name of the reader with a small menu */
	import { ChevronDown, LayoutDashboard, LogIn, LogOut, Trophy } from '@lucide/svelte';
	import { page } from '$app/state';
	import { href } from '#lib/paths';
	import { batchName, session } from '#lib/stores/session.svelte';
	import { toasts } from '#lib/components/ui/toast.svelte';
	import { goto } from '$app/navigation';

	let open = $state(false);
	let root: HTMLElement | undefined = $state();
	let button: HTMLButtonElement | undefined = $state();
	const user = $derived(session.user);
	const first = $derived(user?.name.split(' ')[0]);

	function out() {
		const teacher = user?.teacher;
		open = false;
		session.signOut();
		toasts.show(teacher ? 'You are signed out.' : 'You are signed out. Your progress is saved in your account.');
		if (page.route.id === '/teacher') void goto('/');
	}
</script>

<svelte:window
	onclick={(e) => { if (open && !root?.contains(e.target as Node)) open = false; }}
	onkeydown={(e) => { if (open && e.key === 'Escape') { open = false; button?.focus(); } }}
/>

<div class="account" bind:this={root} class:waiting={!session.ready}>
	{#if user}
		<button type="button" class="btn quiet me" aria-expanded={open} aria-controls="account-menu" bind:this={button} onclick={() => (open = !open)}>
			<span class="face" aria-hidden="true">{user.name[0]}</span>
			<span class="hi">Hi, {first}</span>
			<ChevronDown size={16} aria-hidden="true" />
		</button>
		{#if open}
			<div class="menu" id="account-menu">
				<p><strong>{user.name}</strong><span>{user.email}</span>
					<span>{user.teacher ? 'Teacher of CSE A' : `${user.dept} ${user.section}${user.batch ? `, batch ${batchName(user.batch)}` : ''}`}</span></p>
				{#if user.teacher}
					<a href={href('/teacher')} onclick={() => (open = false)}><LayoutDashboard size={18} aria-hidden="true" /> Teacher dashboard</a>
				{/if}
				<a href={href('/progress')} onclick={() => (open = false)}><Trophy size={18} aria-hidden="true" /> Your progress</a>
				<button type="button" onclick={out}><LogOut size={18} aria-hidden="true" /> Sign out</button>
			</div>
		{/if}
	{:else}
		<button type="button" class="btn primary" onclick={() => session.open()}><LogIn size={18} aria-hidden="true" /> Sign in</button>
	{/if}
</div>

<style>
	.account { position: relative; flex: none; }
	.waiting { visibility: hidden; }
	.btn { white-space: nowrap; }
	.me { padding-inline: 6px 10px; }
	.hi { max-width: 9em; overflow: hidden; text-overflow: ellipsis; font-weight: 700; }
	.face { display: grid; place-items: center; width: 32px; height: 32px; border-radius: 50%; background: var(--second-strong); color: var(--on-strong); font-weight: 700; }
	.menu { position: absolute; right: 0; top: calc(100% + 6px); z-index: 40; width: 270px; padding: var(--space-2); border: var(--border); border-radius: var(--radius); background: var(--surface); box-shadow: var(--shadow-overlay); }
	.menu p { display: grid; padding: var(--space-2) var(--space-3) var(--space-3); margin-bottom: var(--space-2); border-bottom: var(--border); overflow-wrap: anywhere; }
	.menu p span { color: var(--ink-muted); font-size: var(--text-small); }
	.menu a, .menu button { display: flex; align-items: center; gap: var(--space-3); width: 100%; min-height: 44px; padding: 0 var(--space-3); border: 0; border-radius: var(--radius); background: none; color: var(--ink); font: inherit; font-weight: 500; text-decoration: none; cursor: pointer; }
	.menu a:hover, .menu button:hover { background: var(--second-tint); }
	@media (max-width: 599px) { .hi { max-width: 5em; } .me > :global(.lucide-icon) { display: none; } }
	@media (max-width: 379px) { .hi { display: none; } }
</style>
