<script lang="ts">
	/** The steps of signing in: a stand-in for Google's window, the one-time form, and the note for guests */
	import { ArrowRight, BarChart3, LogIn, MonitorSmartphone, X } from '@lucide/svelte';
	import OptionGroup from '#lib/components/ui/OptionGroup.svelte';
	import { batches, batchName, DOMAIN, samples, sectionsOf, session, type Batch, type Dept } from '#lib/stores/session.svelte';
	import { study } from '#lib/stores/study.svelte';
	import { attempts } from '#lib/stores/attempts.svelte';

	let box: HTMLDialogElement | undefined = $state();
	let dept = $state<Dept | ''>('');
	let section = $state('');
	let batch = $state<Batch>(0);
	let mine = $state<'yes' | 'no' | ''>('');
	let tried = $state(false);
	const first = $derived(!session.pending?.dept || !session.pending.batch);

	$effect(() => {
		if (!box) return;
		if (session.step && !box.open) box.showModal();
		if (!session.step && box.open) box.close();
	});
	$effect(() => {
		if (session.step !== 'details') return;
		dept = session.pending?.dept ?? '';
		section = session.pending?.section ?? '';
		batch = session.pending?.batch ?? 0;
		mine = '';
		tried = false;
	});

	const missing = $derived(!batch || !dept || !section || (session.found && !mine));
	function save(e: Event) {
		e.preventDefault();
		tried = true;
		if (missing) return;
		session.finish(mine !== 'no', dept as Dept, section, batch);
	}
</script>

<dialog bind:this={box} class="signin" aria-labelledby="signin-title" onclose={() => session.step && session.close()}>
	{#if session.step === 'accounts'}
		<div class="head">
			<h2 id="signin-title">Choose an account</h2>
			<button type="button" class="btn icon-only" aria-label="Close" onclick={() => session.close()}><X size={20} aria-hidden="true" /></button>
		</div>
		<div class="body">
			<p class="stand-in">In the prototype, this stands in for Google’s own sign-in window. These people are examples.</p>
			<ul>
				{#each samples as user (user.email)}
					<li>
						<button type="button" class="account" onclick={() => session.choose(user)}>
							<span class="face" aria-hidden="true">{user.name[0]}</span>
							<span class="who"><strong>{user.name}</strong><span>{user.email}</span></span>
							<span class="about">{user.about}</span>
						</button>
					</li>
				{/each}
			</ul>
			{#if session.error}<p class="error" role="alert">{session.error}</p>{/if}
		</div>
	{:else if session.step === 'details' && session.pending}
		<div class="head"><h2 id="signin-title">{first ? 'One last step' : 'Is this your progress?'}</h2></div>
		<form class="body" onsubmit={save}>
			<div class="signed">
				<span class="face" aria-hidden="true">{session.pending.name[0]}</span>
				<span class="who"><strong>{session.pending.name}</strong><span>{session.pending.email}</span></span>
			</div>
			{#if first}
				<p>We ask this only once. It puts you in your teacher’s class list.</p>
				<div class="batch">
					<p class="label" aria-hidden="true">Batch</p>
					<OptionGroup
						legend="Batch"
						options={batches.map((b) => ({ value: b, label: batchName(b) }))}
						value={batch}
						onchange={(b: Batch) => (batch = b)}
					/>
					{#if tried && !batch}<p class="error">Choose your batch.</p>{/if}
				</div>
				<div>
					<p class="label" aria-hidden="true">Department</p>
					<OptionGroup
						legend="Department"
						options={Object.keys(sectionsOf).map((d) => ({ value: d as Dept | '', label: d }))}
						value={dept}
						onchange={(d: Dept | '') => { dept = d; section = d && sectionsOf[d].length === 1 ? sectionsOf[d][0] : ''; }}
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
					<p>{study.cleared.size} {study.cleared.size === 1 ? 'topic' : 'topics'} cleared, {attempts.list.length} {attempts.list.length === 1 ? 'quiz attempt' : 'quiz attempts'}.</p>
					<label><input type="radio" name="mine" value="yes" bind:group={mine} /> Yes, add it to my account</label>
					<label><input type="radio" name="mine" value="no" bind:group={mine} /> No, someone else used this computer</label>
					{#if tried && !mine}<p class="error">Choose one of the two.</p>{/if}
				</fieldset>
			{/if}
			<p class="sees">
				<BarChart3 size={20} aria-hidden="true" />
				<span>Your teachers can see your name, batch, department, section, quiz scores, achievements and the games you have played. They cannot see which pages you open. None of it counts towards your marks.</span>
			</p>
			<div class="actions">
				<button type="submit" class="btn primary">Save and continue <ArrowRight size={18} aria-hidden="true" /></button>
				<button type="button" class="btn quiet" onclick={() => session.close()}>Cancel sign-in</button>
			</div>
		</form>
	{:else if session.step === 'guest'}
		<div class="head"><h2 id="signin-title">Continue without signing in?</h2></div>
		<div class="body">
			<p>Everything in the guide is open to you either way. Signing in adds two things:</p>
			<ul class="gains">
				<li>
					<MonitorSmartphone size={24} aria-hidden="true" />
					<span><strong>Your progress on every device</strong>Start a topic on your phone, and take its quiz in the lab.</span>
				</li>
				<li>
					<BarChart3 size={24} aria-hidden="true" />
					<span><strong>Help from your teacher</strong>Your teacher can see which topics are difficult for you.</span>
				</li>
			</ul>
			<p class="small">Without it, your progress stays in this browser. You can sign in later, and it comes with you.</p>
			<div class="actions">
				<button type="button" class="btn primary" onclick={() => session.open()}><LogIn size={18} aria-hidden="true" /> Sign in</button>
				<button type="button" class="btn" onclick={() => session.stayGuest()}>Continue without signing in</button>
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
	.head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); padding: var(--space-4) var(--space-5) 0; min-height: 60px; }
	h2 { font-size: var(--text-section); }
	.body { display: grid; gap: var(--space-4); padding: var(--space-3) var(--space-5) var(--space-5); }
	ul { display: grid; gap: var(--space-2); margin: 0; padding: 0; list-style: none; }
	.stand-in { padding: var(--space-2) var(--space-3); border-radius: var(--radius); background: var(--note); font-size: var(--text-small); }
	.account { display: grid; grid-template-columns: 40px minmax(0, 1fr); gap: 0 var(--space-3); align-items: center; width: 100%; padding: var(--space-2) var(--space-3); border: var(--border-control); border-radius: var(--radius); background: var(--surface); color: var(--ink); font: inherit; text-align: left; cursor: pointer; }
	.account:hover { border-color: var(--line-second); background: var(--second-tint); }
	.about { grid-column: 2; color: var(--ink-muted); font-size: var(--text-small); }
	.face { display: grid; place-items: center; width: 40px; height: 40px; border-radius: 50%; background: var(--second-strong); color: var(--on-strong); font-weight: 700; }
	.who { display: grid; min-width: 0; line-height: 1.35; overflow-wrap: anywhere; }
	.who > span { font-size: var(--text-small); }
	.signed { display: flex; align-items: center; gap: var(--space-3); }
	.label { margin-bottom: 6px; font-weight: 700; }
	.error { color: var(--incorrect); font-weight: 500; font-size: var(--text-small); }
	.found { display: grid; gap: var(--space-1); margin: 0; padding: var(--space-3); border: var(--border-control); border-radius: var(--radius); }
	.found legend { padding: 0 var(--space-1); font-weight: 700; }
	.found label { display: flex; align-items: center; gap: var(--space-2); min-height: 40px; cursor: pointer; }
	.found input { width: 20px; height: 20px; flex: none; accent-color: var(--second-strong); }
	.sees { display: grid; grid-template-columns: 20px 1fr; gap: var(--space-3); color: var(--ink-muted); font-size: var(--text-small); }
	.gains { gap: var(--space-3); }
	.gains li { display: grid; grid-template-columns: 24px 1fr; gap: var(--space-3); }
	.gains :global(svg) { color: var(--second-ink); }
	.gains strong { display: block; }
	.small { color: var(--ink-muted); font-size: var(--text-small); }
	.actions { display: flex; flex-wrap: wrap; gap: var(--space-2); }
	/* Two and two, because four do not fit in one row */
	@media (max-width: 479px) { .batch > :global(fieldset) { display: grid; grid-template-columns: 1fr 1fr; } }
	@media (max-width: 479px) { .actions .btn { width: 100%; justify-content: center; } }
</style>
