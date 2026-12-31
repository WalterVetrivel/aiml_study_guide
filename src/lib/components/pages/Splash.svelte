<script lang="ts">
	/**
	 * The welcome screen of the guide, on the home page: a message, the display settings and
	 * the scenery. The button, scrolling down or Escape goes in: the words fade, the scenery
	 * glides into the hero, and the home page comes in around it (motion.css).
	 */
	import { onMount } from 'svelte';
	import { ArrowRight, Check, ChevronsDown, LogIn, Moon, Pencil, Sun } from '@lucide/svelte';
	import { settings, type Palette, type Theme } from '#lib/stores/settings.svelte';
	import NameForm from '#lib/components/student/NameForm.svelte';
	import { signIn } from '#lib/account/config';
	import { session } from '#lib/stores/session.svelte';
	import { student } from '#lib/stores/student.svelte';
	import { hills } from './hills';
	import Scenery from './Scenery.svelte';

	/** `ondone` runs when the scenery is in its place in the hero */
	let { ondone }: { ondone: () => void } = $props();

	const words = 'Welcome to the study guide for Foundations of AI & ML'.split(' ');
	/** Svelte drops a space at the end of a loop */
	const space = ' ';
	const themes: { value: Palette; label: string }[] = [
		{ value: 'sunset', label: 'Autumn' },
		{ value: 'meadow', label: 'Summer' },
		{ value: 'sky', label: 'Winter' }
	];
	const modes: { value: Theme; label: string; icon: typeof Sun }[] = [
		{ value: 'light', label: 'Day', icon: Sun },
		{ value: 'dark', label: 'Night', icon: Moon }
	];

	let dialog: HTMLDialogElement;
	let scenery: { element: () => HTMLElement; hurry: () => void };
	let leaving = $state(false);
	/** What is in the name box, saved or not */
	let typed = $state('');
	/** The name was given on this visit */
	let met = $state(false);
	let renaming = $state(false);
	let goIn: HTMLButtonElement | undefined = $state();
	/** With an account, the name comes from the college. Guests can still give one in the side menu. */
	const asking = $derived(!session.enabled && (!student.name || renaming));
	/** The built page cannot know if the reader can sign in here */
	const unsure = $derived(signIn === 'on' && !session.ready);
	const hello = $derived(session.user ? 'Welcome' : met ? 'Nice to meet you' : 'Welcome back');
	/** The mascot wanders off some time after he has said hello */
	let bored = $state(false);
	$effect(() => {
		if (asking) return void (bored = false);
		const timer = setTimeout(() => (bored = true), 9000);
		return () => clearTimeout(timer);
	});
	const robSays = $derived.by(() => {
		if (!student.ready || bored) return undefined;
		if (session.enabled && !student.name) return 'Hi, I’m Rob the Robot. Come on in!';
		if (asking) return 'Hi, I’m Rob the Robot. What’s your name?';
		return `${hello}, ${student.name}.`;
	});
	/** Before this time a scroll is left over from the page before */
	let ready = 0;

	onMount(() => {
		const root = document.documentElement;
		// Not marked by theme-init.js: the address points into the page, or the scripts came late
		if (root.dataset.splash === undefined) return ondone();
		window.scrollTo(0, 0);
		dialog.showModal();
		// A screen reader starts with the welcome, not with the first setting
		dialog.focus({ preventScroll: true });
		// On a small screen the browser has scrolled down to that setting
		dialog.scrollTop = 0;
		ready = performance.now() + 500;
		return () => delete root.dataset.splash;
	});

	/** A guest is told once what signing in is for */
	function enter() {
		if (!leaving) session.asGuest(() => void go());
	}

	async function go() {
		if (leaving) return;
		// A name that was typed counts, also without the button beside it
		if (asking && typed.trim()) student.rename(typed);
		const root = document.documentElement;
		const scene = scenery.element();
		const hero = document.querySelector('.hero-art');
		const token = getComputedStyle(root).getPropertyValue('--dur-flight').trim();
		// The build can shorten 1150ms to 1.15s
		const time = parseFloat(token) * (token.endsWith('ms') ? 1 : 1000);
		window.scrollTo(0, 0);

		if (hero && time > 0) {
			scenery.hurry();
			const place = (el: Element) => {
				const { left, top, width, height } = el.getBoundingClientRect();
				return { left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px` };
			};
			const from = place(scene);
			// The words keep their place when the scenery leaves the layout
			dialog.style.gridTemplateRows = `${from.height} auto auto`;
			Object.assign(scene.style, from);
			root.dataset.arriving = 'flying';
			leaving = true;
			await scene
				.animate([from, place(hero)], {
					duration: time,
					easing: getComputedStyle(root).getPropertyValue('--ease-flight'),
					fill: 'forwards'
				})
				.finished.catch(() => {});
			root.dataset.arriving = 'landed';
			// The last parts of the page are still coming in
			setTimeout(() => delete root.dataset.arriving, 600);
		}
		if (!dialog?.isConnected) return;
		delete root.dataset.splash;
		dialog.close();
		// The keyboard and screen readers go on from the start of the page
		document.getElementById('main')?.focus({ preventScroll: true });
		ondone();
	}

	/** Nothing more of the splash is under the edge of the screen */
	const atEnd = () => dialog.scrollTop + dialog.clientHeight >= dialog.scrollHeight - 2;

	/** The same flick that scrolls to the end of the splash does not also go in */
	let scrolledAt = 0;
	let pulled = 0;
	let touchedAt: number | undefined;

	function onwheel(e: WheelEvent) {
		if (e.ctrlKey) return; // zooming
		if (leaving) return e.preventDefault();
		const now = performance.now();
		const rested = now - scrolledAt > 350;
		if (!rested) scrolledAt = now;
		pulled = e.deltaY > 0 && rested && now > ready && atEnd() ? pulled + e.deltaY : 0;
		// Firefox can count in lines
		if (pulled > (e.deltaMode === WheelEvent.DOM_DELTA_PIXEL ? 30 : 0)) {
			e.preventDefault();
			void enter();
		}
	}

	function onkeydown(e: KeyboardEvent) {
		// The shortcuts of the page, such as search, wait until the reader is in
		e.stopPropagation();
		if ((e.target as Element).matches('input:not([type="radio"], [type="checkbox"])')) return;
		const down =
			['PageDown', 'End'].includes(e.key) ||
			(['ArrowDown', ' '].includes(e.key) && e.target === dialog);
		if (!down || !atEnd()) return;
		e.preventDefault();
		void enter();
	}

	/** The wheel listener has to be able to stop the scroll, so it cannot be passive */
	function gestures(node: HTMLElement) {
		node.addEventListener('wheel', onwheel, { passive: false });
		return () => node.removeEventListener('wheel', onwheel);
	}
</script>

<dialog
	bind:this={dialog}
	class="splash"
	class:leaving
	tabindex="-1"
	aria-labelledby="welcome"
	{@attach gestures}
	{onkeydown}
	oncancel={(e) => {
		e.preventDefault();
		void enter();
	}}
	onscroll={() => (scrolledAt = performance.now())}
	ontouchstart={(e) => {
		touchedAt = e.touches.length === 1 && atEnd() ? e.touches[0].clientY : undefined;
	}}
	ontouchmove={(e) => {
		if (touchedAt === undefined || touchedAt - e.touches[0].clientY < 45) return;
		touchedAt = undefined;
		void enter();
	}}
>
	<Scenery bind:this={scenery} play words={robSays} landed={leaving} flying={leaving} />
	<div class="panel">
		<div>
			<h1 id="welcome">
				{#each words as word, i (i)}
					<span class="word"><span class="w{i}">{word}</span></span>{space}
				{/each}
			</h1>
			<div class="message">
				<p>
					This site was created by Walter Vetrivel S, AP/CSE, Knowledge Institute of Technology, to
					help students engage well with the course content and prepare for their exams.
				</p>
				<p>
					This guide is meant to be a supplement to and not a replacement of the textbooks and the
					official course materials provided.
				</p>
			</div>
		</div>
		<div class="choices">
			<div
				class="who"
				class:waiting={!student.ready || unsure}
				hidden={session.enabled && !student.name}
			>
				{#if asking}
					<NameForm
						label="What is your name?"
						note="Rob the Robot would like to know. It is saved in this browser only."
						bind:value={typed}
						onsave={(name: string) => {
							student.rename(name);
							met = true;
							renaming = false;
							goIn?.focus();
						}}
					/>
				{:else}
					<p class="hello" role="status">{hello}, {student.name}.</p>
					{#if session.user}
						<button type="button" class="btn quiet" onclick={() => session.signOut()}>
							Not you? Sign out
						</button>
					{:else if !session.enabled}<button
							type="button"
							class="btn quiet icon-only"
							aria-label="Change your name"
							title="Change your name"
							onclick={() => {
								typed = student.name;
								renaming = true;
							}}
						>
							<Pencil size={18} aria-hidden="true" />
						</button>{/if}
				{/if}
			</div>
			<fieldset>
				<legend>Choose a theme</legend>
				<div class="themes">
					{#each themes as { value, label } (value)}
						<label class="theme clickable {value}">
							<input
								type="radio"
								name="splash-theme"
								{value}
								checked={settings.palette === value}
								onchange={() => settings.setPalette(value)}
							/>
							<svg
								class="mini mini-{value}"
								viewBox="0 0 160 70"
								preserveAspectRatio="xMidYMax slice"
								aria-hidden="true"
							>
								<rect width="160" height="70" />
								<circle cx="42" cy="22" r="10" />
								{#each hills as d, i (d)}
									<path
										class="m{i + 1}"
										transform="translate(0 {[8, 9, 10, 13][i]}) scale(.1455 .13)"
										{d}
									/>
								{/each}
							</svg>
							<span class="name">
								{label}
								<span class="tick"><Check size={18} aria-hidden="true" /></span>
							</span>
						</label>
					{/each}
				</div>
			</fieldset>
			<div class="row">
				<fieldset>
					<legend>Choose day or night</legend>
					<div class="modes">
						{#each modes as { value, label, icon: Icon } (value)}
							<label class={value}>
								<input
									type="radio"
									name="splash-mode"
									{value}
									checked={settings.theme === value}
									onchange={() => settings.setTheme(value)}
								/>
								<Icon size={18} aria-hidden="true" />
								{label}
							</label>
						{/each}
					</div>
				</fieldset>
				<label class="calm">
					<input
						type="checkbox"
						checked={!settings.reduceMotion}
						onchange={() => settings.toggleMotion()}
					/>
					<span class="box"><Check size={16} aria-hidden="true" /></span>
					Animations
				</label>
			</div>
			<div class="go" class:waiting={unsure}>
				{#if session.enabled && !session.user}
					<div class="ways">
						<button type="button" class="btn primary enter" onclick={() => session.open()}>
							<LogIn size={20} aria-hidden="true" /> Sign in with your college email
						</button>
						<button type="button" class="btn enter plain" onclick={enter}>
							Continue without signing in
						</button>
					</div>
				{:else}
					<button type="button" class="btn primary enter" bind:this={goIn} onclick={enter}>
						Enter the study guide <ArrowRight size={20} aria-hidden="true" />
					</button>
				{/if}
				<p class="later">
					{session.enabled
						? 'You can change these later in the side menu, under Display.'
						: 'You can change these later in the top bar and side menu.'}
				</p>
			</div>
		</div>
	</div>
	<button
		type="button"
		class="cue"
		onclick={() => {
			if (atEnd()) void enter();
			else
				dialog.scrollTo({
					top: dialog.scrollHeight,
					behavior: settings.reduceMotion ? 'instant' : 'smooth'
				});
		}}
	>
		Scroll down <span class="down"><ChevronsDown size={18} aria-hidden="true" /></span>
	</button>
</dialog>

<style>
	.splash {
		--fade: 420ms;
		position: fixed;
		inset: 0;
		width: 100%;
		height: 100%;
		max-width: none;
		max-height: none;
		margin: 0;
		padding: 0;
		overflow: hidden auto;
		overscroll-behavior: contain;
		border: 0;
		background: var(--paper);
		color: var(--ink);
		/* The splash is there from the first moment, unlike other dialogs */
		opacity: 1;
		transform: none;
		transition: none;
	}

	.splash:focus {
		outline: none;
	}

	.splash::backdrop {
		overflow: hidden;
		overscroll-behavior: contain;
		background: var(--paper);
		transition: none;
	}

	.splash[open],
	:global(:root[data-splash]) .splash {
		display: grid;
		grid-template-rows: minmax(clamp(160px, 27vh, 260px), 1fr) auto auto;
	}

	/* Until the scripts have started, it is not yet a real dialog, and has to lie over the page */
	.splash:not([open]) {
		z-index: 60;
	}

	.panel {
		position: relative;
		grid-row: 2;
		display: grid;
		grid-template-columns: minmax(0, 1.12fr) minmax(0, 1fr);
		align-items: start;
		gap: var(--space-5) clamp(32px, 6vw, 96px);
		width: 100%;
		max-width: 1296px;
		margin: 0 auto;
		padding: var(--space-3) clamp(20px, 5vw, 56px) clamp(4px, 1.5vh, 16px);
	}

	h1 {
		font-size: clamp(1.8rem, 3.35vw, 2.9rem);
		line-height: 1.1;
	}

	/* Each word rises from behind an edge */
	.word {
		display: inline-block;
		margin-bottom: -0.16em;
		padding-bottom: 0.16em;
		overflow: clip;
		vertical-align: top;
	}

	.word > span {
		display: inline-block;
	}

	.message {
		display: grid;
		gap: var(--space-3);
		max-width: 62ch;
		margin-top: var(--space-4);
		color: var(--ink-muted);
		font-size: 1.0625rem;
	}

	.choices {
		display: grid;
		gap: var(--space-4);
		padding-top: var(--space-2);
	}

	/* As tall as the name box, so that nothing below it moves */
	.who {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		min-height: 100px;
	}

	.who[hidden] {
		display: none;
	}

	.ways {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2) var(--space-3);
	}

	.who .btn {
		white-space: nowrap;
	}

	.plain {
		font-weight: 500;
	}

	@media (max-width: 860px) {
		.ways {
			width: 100%;
		}
	}

	/* Until it is known if there is a saved name */
	.waiting {
		visibility: hidden;
	}

	.hello {
		min-width: 0;
		overflow-wrap: anywhere;
		font-family: var(--font-head);
		font-size: var(--text-section);
		font-weight: 700;
		line-height: 1.2;
	}

	fieldset {
		min-width: 0;
		margin: 0;
		padding: 0;
		border: 0;
	}

	legend {
		margin-bottom: var(--space-2);
		padding: 0;
		font-weight: 700;
	}

	label {
		position: relative;
		cursor: pointer;
	}

	/* The real input covers its option, so it takes clicks, taps and keys */
	input {
		position: absolute;
		inset: 0;
		z-index: 1;
		width: 100%;
		height: 100%;
		margin: 0;
		opacity: 0;
		cursor: pointer;
	}

	label:has(:focus-visible) {
		outline: 3px solid var(--second-ink);
		outline-offset: 2px;
		border-radius: var(--radius);
	}

	.themes {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: var(--space-3);
	}

	.theme {
		display: grid;
		overflow: hidden;
		border: var(--border-card);
		border-radius: var(--radius);
		background: var(--surface);
		font-size: 0.9375rem;
		font-weight: 500;
		line-height: 1.25;
		cursor: pointer;
	}

	.name {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 6px;
		min-height: 42px;
		padding: 9px 10px;
	}

	.tick {
		display: grid;
		scale: 0;
		transition: scale var(--dur-play) var(--spring);
	}

	/* What is chosen comes from the page itself, so it is right before the scripts start */
	:global(:root:not([data-palette='meadow'], [data-palette='sky'])) .sunset,
	:global(:root[data-palette='meadow']) .meadow,
	:global(:root[data-palette='sky']) .sky {
		background: var(--second-strong);
		color: var(--on-strong);

		.tick {
			scale: 1;
		}
	}

	.mini {
		display: block;
		width: 100%;
		height: clamp(44px, 8vh, 72px);
	}

	.mini > * {
		transition: fill var(--fade) ease;
	}

	.mini rect {
		fill: var(--mini-sky);
	}

	.mini circle {
		fill: var(--mini-star);
	}

	.m1 {
		fill: var(--mini-hill-1);
	}

	.m2 {
		fill: var(--mini-hill-2);
	}

	.m3 {
		fill: var(--mini-hill-3);
	}

	.m4 {
		fill: var(--mini-hill-4);
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		gap: var(--space-4);
	}

	.modes {
		position: relative;
		display: inline-grid;
		grid-template-columns: 1fr 1fr;
		padding: 3px;
		border: var(--border-control);
		border-radius: var(--radius);
		background: var(--surface);
		transition: background-color var(--fade) ease;
	}

	.modes::before {
		content: '';
		position: absolute;
		inset: 3px 50% 3px 3px;
		border-radius: var(--radius);
		background: var(--button-on);
		transition: translate var(--dur-play) var(--ease);
	}

	:global(:root[data-theme='dark']) .modes::before {
		translate: 100% 0;
	}

	.modes label {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: var(--space-2);
		min-height: 40px;
		padding: 0 18px;
		font-weight: 500;
		transition: color var(--dur-hover) ease;
	}

	:global(:root:not([data-theme='dark'])) .light,
	:global(:root[data-theme='dark']) .dark {
		color: var(--on-strong);
	}

	.calm {
		display: inline-flex;
		align-items: center;
		gap: 9px;
		min-height: 48px;
		font-weight: 500;
	}

	.box {
		display: grid;
		place-items: center;
		width: 22px;
		height: 22px;
		border: 1px solid var(--edge);
		border-radius: var(--radius);
		background: var(--surface);
		color: transparent;
	}

	:global(:root[data-motion='reduce']) .box {
		border-color: var(--second-strong);
		background: var(--button-on);
		color: var(--on-strong);
	}

	.go {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-3) var(--space-4);
	}

	.enter {
		justify-content: center;
		min-height: 50px;
		padding: 0 22px;
		font-size: 1.0625rem;
		font-weight: 700;
	}

	.later {
		flex: 1 1 200px;
		color: var(--ink-muted);
		font-size: var(--text-small);
		line-height: 1.45;
	}

	/* At the bottom of the screen, also when the splash is taller than that */
	.cue {
		position: sticky;
		bottom: 0;
		z-index: 2;
		grid-row: 3;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 6px;
		width: 100%;
		min-height: 44px;
		padding: 0 0 env(safe-area-inset-bottom);
		border: 0;
		background: var(--paper);
		color: var(--ink-muted);
		font: inherit;
		font-size: var(--text-small);
		font-weight: 500;
		cursor: pointer;
		transition: background-color var(--fade) ease;
	}

	.cue:hover {
		color: var(--ink);
	}

	.cue:focus-visible {
		outline-offset: -3px;
	}

	.down {
		display: grid;
	}

	@media (max-width: 860px) {
		.splash[open],
		:global(:root[data-splash]) .splash {
			grid-template-rows: minmax(clamp(140px, 20vh, 220px), 1fr) auto auto;
		}

		.panel {
			grid-template-columns: minmax(0, 1fr);
			gap: var(--space-4);
			max-width: 680px;
			padding-bottom: 0;
		}

		h1 {
			font-size: 1.6rem;
		}

		.message {
			gap: var(--space-2);
			margin-top: var(--space-2);
			font-size: 0.9375rem;
			line-height: 1.5;
		}

		.choices {
			gap: var(--space-3);
			padding-top: 0;
		}

		.name {
			padding: var(--space-2);
			font-size: var(--text-small);
		}

		.go {
			position: sticky;
			bottom: calc(44px + env(safe-area-inset-bottom));
			z-index: 2;
			padding-top: var(--space-2);
			background: var(--paper);
			transition: background-color var(--fade) ease;
		}

		/* The settings fade out under the button */
		.go::before {
			content: '';
			position: absolute;
			inset: -20px 0 100%;
			background: var(--paper);
			mask-image: linear-gradient(transparent, black);
			pointer-events: none;
		}

		.enter {
			width: 100%;
		}

		.later {
			display: none;
		}
	}

	@media (min-width: 861px) and (max-height: 760px) {
		h1 {
			font-size: clamp(1.7rem, 2.8vw, 2.3rem);
		}

		.message {
			font-size: var(--text-body);
		}
	}

	/* The words arrive one after the other */
	:global(:root[data-motion='full']) .splash {
		.word > span {
			animation: word-up 760ms cubic-bezier(0.16, 1, 0.3, 1) calc(480ms + var(--w, 0) * 55ms)
				backwards;
		}

		:is(.message p, .choices > *) {
			animation: rise 620ms var(--ease) 900ms backwards;
		}

		.message p + p {
			animation-delay: 1010ms;
		}

		.choices > :nth-child(1) {
			animation-delay: 1120ms;
		}

		.choices > :nth-child(2) {
			animation-delay: 1230ms;
		}

		.choices > :nth-child(3) {
			animation-delay: 1340ms;
		}

		.choices > :nth-child(4) {
			animation-delay: 1450ms;
		}

		.cue {
			animation: show 620ms ease 1600ms backwards;
		}

		.down {
			animation: nod 1800ms ease-in-out 2200ms infinite;
		}
	}

	.w1 {
		--w: 1;
	}
	.w2 {
		--w: 2;
	}
	.w3 {
		--w: 3;
	}
	.w4 {
		--w: 4;
	}
	.w5 {
		--w: 5;
	}
	.w6 {
		--w: 6;
	}
	.w7 {
		--w: 7;
	}
	.w8 {
		--w: 8;
	}
	.w9 {
		--w: 9;
	}
	.w10 {
		--w: 10;
	}

	:global(:root[data-motion='reduce']) .splash,
	:global(:root[data-motion='reduce']) .splash * {
		transition: none;
	}

	/* On the way in */
	.leaving,
	.leaving::backdrop {
		overflow: hidden;
		background: transparent;
		transition: background-color 500ms ease 120ms;
	}

	.leaving :is(.panel, .cue) {
		opacity: 0;
		translate: 0 28px;
		pointer-events: none;
		transition:
			opacity 280ms ease,
			translate var(--fade) var(--ease);
	}

	@keyframes word-up {
		from {
			transform: translateY(112%) rotate(5deg);
		}
	}

	@keyframes show {
		from {
			opacity: 0;
		}
	}

	@keyframes nod {
		0%,
		60%,
		100% {
			transform: none;
		}
		30% {
			transform: translateY(5px);
		}
	}

	@media (forced-colors: active) {
		label:has(:checked) {
			outline: 2px solid Highlight;
		}
	}

	@media print {
		.splash {
			display: none !important;
		}
	}
</style>
