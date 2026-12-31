<script lang="ts">
	/** The steps of signing in: what it is for, the way to Google's window, and the one-time form */
	import { tick } from 'svelte';
	import { ArrowRight, BarChart3, LogIn, MonitorSmartphone, X } from '@lucide/svelte';
	import OptionGroup from '#lib/components/ui/OptionGroup.svelte';
	import { batchesOn, batchName, depts, DOMAIN, sectionsOf, type Dept } from '#lib/account/college';
	import { everything } from '#lib/stores/everything';
	import { contents } from '#lib/stores/moved';
	import { session } from '#lib/stores/session.svelte';

	const batches = batchesOn(new Date());
	const waiting = {
		code: 'Getting ready…',
		google: 'Waiting for Google…',
		record: 'Opening your account…'
	};

	let box: HTMLDialogElement | undefined = $state();
	let title: HTMLHeadingElement | undefined = $state();
	let batch = $state(0);
	let dept = $state<Dept | ''>('');
	let section = $state('');
	let mine = $state<'yes' | 'no' | ''>('');
	let tried = $state(false);
	const held = $derived(session.found ? contents(everything()) : []);

	$effect(() => {
		if (!session.step) return box?.close();
		if (session.step === 'details') {
			({ batch = 0, dept = '', section = '' } = session.pending?.place ?? {});
			mine = '';
			tried = false;
		}
		if (!box?.open) box?.showModal();
		// A screen reader starts each step with its title
		void tick().then(() => title?.focus());
	});

	function save(e: SubmitEvent) {
		e.preventDefault();
		tried = true;
		if (!batch || !dept || !section || (session.found && !mine)) return;
		void session.finish({ batch, dept, section }, mine === 'yes');
	}
</script>

{#snippet problem()}
	<div role="alert">
		{#if session.error}<p class="error">{session.error}</p>{/if}
	</div>
{/snippet}

<dialog
	bind:this={box}
	class="signin"
	aria-labelledby="signin-title"
	onclose={() => session.step && session.close()}
>
	{#if session.step === 'google'}
		<div class="head">
			<h2 id="signin-title" tabindex="-1" bind:this={title}>Sign in</h2>
			<button
				type="button"
				class="btn icon-only"
				aria-label="Close"
				onclick={() => session.close()}
			>
				<X size={20} aria-hidden="true" />
			</button>
		</div>
		<div class="body">
			<p>
				Google opens in a new window and asks for your account. Choose your college account, which
				ends in <strong>{DOMAIN}</strong>. We never see your password.
			</p>
			{@render problem()}
			<div role="status">
				{#if session.slow}
					<p class="small">
						Finish signing in in Google’s window. If you do not see it, try again.
					</p>
				{/if}
			</div>
			<div class="actions">
				<button
					type="button"
					class="btn primary"
					aria-disabled={!!session.busy && !session.slow}
					onclick={() => session.google()}
				>
					<LogIn size={18} aria-hidden="true" />
					{session.slow
						? 'Try again'
						: session.busy
							? waiting[session.busy]
							: 'Continue with Google'}
				</button>
				<button type="button" class="btn quiet" onclick={() => session.close()}>Not now</button>
			</div>
		</div>
	{:else if session.step === 'details' && session.pending}
		<div class="head">
			<h2 id="signin-title" tabindex="-1" bind:this={title}>
				{session.pending.place ? 'Is this your progress?' : 'One last step'}
			</h2>
		</div>
		<form class="body" onsubmit={save}>
			<div class="signed">
				<span class="face" aria-hidden="true">{session.pending.name[0]}</span>
				<span class="who">
					<strong>{session.pending.name}</strong><span>{session.pending.email}</span>
				</span>
			</div>
			{#if !session.pending.place}<p>
					We ask this only once. It puts you in your teacher’s class list.
				</p>
				<div class="batch">
					<p class="label" aria-hidden="true">Batch</p>
					<OptionGroup
						legend="Batch"
						options={batches.map((b) => ({ value: b, label: batchName(b) }))}
						value={batch}
						onchange={(b: number) => (batch = b)}
					/>
					{#if tried && !batch}<p class="error">Choose your batch.</p>{/if}
				</div>
				<div>
					<p class="label" aria-hidden="true">Department</p>
					<OptionGroup
						legend="Department"
						options={depts.map((d) => ({ value: d, label: d }))}
						value={dept}
						onchange={(d: Dept | '') => {
							dept = d;
							section = '';
						}}
					/>
					{#if tried && !dept}<p class="error">Choose your department.</p>{/if}
				</div>
				{#if dept}
					<div>
						<p class="label" aria-hidden="true">Section</p>
						<OptionGroup
							legend="Section"
							options={sectionsOf[dept].map((s) => ({ value: s, label: s }))}
							value={section}
							onchange={(s: string) => (section = s)}
						/>
						{#if tried && !section}<p class="error">Choose your section.</p>{/if}
					</div>
				{/if}
			{/if}
			{#if session.found}
				<fieldset class="found">
					<legend>This browser already has progress. Is it yours?</legend>
					<p>{held.join(', ')}</p>
					<label>
						<input type="radio" name="mine" value="yes" bind:group={mine} /> Yes, add it to my account
					</label>
					<label>
						<input type="radio" name="mine" value="no" bind:group={mine} /> No, it is someone else’s.
						Remove it from this browser
					</label>
					{#if tried && !mine}<p class="error">Choose one of the two.</p>{/if}
				</fieldset>
			{/if}
			<p class="sees">
				<BarChart3 size={20} aria-hidden="true" />
				<span>
					Your teachers can see your name, batch, department, section, quiz scores, achievements and
					the games you have played. They cannot see which pages you open. None of it counts towards
					your marks.
				</span>
			</p>
			{@render problem()}
			<div class="actions">
				<button type="submit" class="btn primary" aria-disabled={!!session.busy}>
					{session.busy ? 'Saving…' : 'Save and continue'}
					<ArrowRight size={18} aria-hidden="true" />
				</button>
				<button type="button" class="btn quiet" onclick={() => session.close()}>
					Cancel sign-in
				</button>
			</div>
		</form>
	{:else if session.step === 'leave'}
		<div class="head">
			<h2 id="signin-title" tabindex="-1" bind:this={title}>Some progress is not saved yet</h2>
		</div>
		<div class="body">
			<p>
				We could not send your latest scores to your account. If you sign out now, this browser
				forgets them, and you lose them.
			</p>
			<div class="actions">
				<button type="button" class="btn primary" onclick={() => session.close()}>
					Stay signed in
				</button>
				<button type="button" class="btn" onclick={() => session.signOut(true)}>
					Sign out and lose them
				</button>
			</div>
		</div>
	{:else if session.step === 'guest'}
		<div class="head">
			<h2 id="signin-title" tabindex="-1" bind:this={title}>Continue without signing in?</h2>
		</div>
		<div class="body">
			<p>Everything in the guide is open to you either way. Signing in adds two things:</p>
			<ul class="gains">
				<li>
					<MonitorSmartphone size={24} aria-hidden="true" />
					<span>
						<strong>Your progress on every device</strong>Start a topic on your phone, and take its
						quiz in the lab.
					</span>
				</li>
				<li>
					<BarChart3 size={24} aria-hidden="true" />
					<span>
						<strong>Help from your teacher</strong>Your teacher can see which topics are difficult
						for you.
					</span>
				</li>
			</ul>
			<p class="small">
				Without it, your progress stays in this browser. You can sign in later, and it comes with
				you.
			</p>
			<div class="actions">
				<button type="button" class="btn primary" onclick={() => session.open()}>
					<LogIn size={18} aria-hidden="true" /> Sign in
				</button>
				<button type="button" class="btn" onclick={() => session.stayGuest()}>
					Continue without signing in
				</button>
			</div>
		</div>
	{/if}
</dialog>

<style>
	.signin {
		width: min(520px, calc(100vw - 32px));
		max-height: calc(100dvh - 32px);
		padding: 0;
		overflow: auto;
		border: var(--border-card);
		border-radius: var(--radius);
		background: var(--surface);
		color: var(--ink);
		box-shadow: var(--shadow-overlay);
	}
	.head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-3);
		padding: var(--space-4) var(--space-5) 0;
		min-height: 60px;
	}
	h2 {
		font-size: var(--text-section);
	}
	/* An empty message takes no room, but it stays there for screen readers */
	[role]:not(:has(p)) {
		position: absolute;
	}

	h2:focus {
		outline: none;
	}
	[aria-disabled='true'] {
		opacity: 0.65;
	}
	.body {
		display: grid;
		gap: var(--space-4);
		padding: var(--space-3) var(--space-5) var(--space-5);
	}
	ul {
		display: grid;
		gap: var(--space-2);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.face {
		display: grid;
		place-items: center;
		width: 40px;
		height: 40px;
		border-radius: 50%;
		background: var(--second-strong);
		color: var(--on-strong);
		font-weight: 700;
	}
	.who {
		display: grid;
		min-width: 0;
		line-height: 1.35;
		overflow-wrap: anywhere;
	}
	.who > span {
		font-size: var(--text-small);
	}
	.signed {
		display: flex;
		align-items: center;
		gap: var(--space-3);
	}
	.label {
		margin-bottom: 6px;
		font-weight: 700;
	}
	.error {
		color: var(--incorrect);
		font-weight: 500;
		font-size: var(--text-small);
	}
	.sees {
		display: grid;
		grid-template-columns: 20px 1fr;
		gap: var(--space-3);
		color: var(--ink-muted);
		font-size: var(--text-small);
	}
	.found {
		display: grid;
		gap: var(--space-1);
		margin: 0;
		padding: var(--space-3);
		border: var(--border-control);
		border-radius: var(--radius);
	}

	.found input {
		flex: none;
		margin: 0;
	}

	.found legend {
		padding: 0 var(--space-1);
		font-weight: 700;
	}

	.found label {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		min-height: 40px;
		cursor: pointer;
	}

	.found input {
		flex: none;
		width: 20px;
		height: 20px;
		accent-color: var(--second-strong);
	}

	.gains {
		gap: var(--space-3);
	}
	.gains li {
		display: grid;
		grid-template-columns: 24px 1fr;
		gap: var(--space-3);
	}
	.gains :global(svg) {
		color: var(--second-ink);
	}
	.gains strong {
		display: block;
	}
	.small {
		color: var(--ink-muted);
		font-size: var(--text-small);
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}
	/* Two and two, because four do not fit in one row */
	@media (max-width: 479px) {
		.batch > :global(fieldset) {
			display: grid;
			grid-template-columns: 1fr 1fr;
		}
	}
	@media (max-width: 479px) {
		.actions .btn {
			width: 100%;
			justify-content: center;
		}
	}
</style>
