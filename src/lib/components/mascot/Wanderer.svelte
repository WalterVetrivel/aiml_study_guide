<script lang="ts">
	/**
	 * The mascot, wandering from side to side in the box of its parent. Now and then he looks
	 * around, spins or jumps, and if he has something to say, he says it in a speech bubble.
	 * He only moves while he can be seen, and stands still when motion is reduced. The bubble
	 * is an extra for the eyes: what it says must also be on the page or not matter.
	 */
	import { onMount, tick, untrack } from 'svelte';
	import type { Direction, RobotMood } from '#lib/games/types';
	import { settings } from '#lib/stores/settings.svelte';
	import { study } from '#lib/stores/study.svelte';
	import Mascot from './Mascot.svelte';
	import type { Moves } from './moves';

	interface Props {
		/** What to say next: words, or a copy of a part of the page */
		say?: () => string | Node | undefined;
		/** Seconds before he first speaks, and the shortest and longest time between two bubbles */
		first?: number;
		gap?: [number, number];
		/** Where he starts and rests, from 0 on the left to 1 on the right */
		home?: number;
		/** He stands at home and keeps saying this, also when motion is reduced */
		hold?: string;
		/** Sends him home and keeps him there */
		rest?: boolean;
	}

	let { say, first = 6, gap = [12, 22], home = 0.5, hold, rest = false }: Props = $props();

	let track: HTMLElement;
	let rail: HTMLElement;
	let bubble: HTMLElement;
	let mascot: Moves;
	let mood = $state<RobotMood>('ready');
	let facing = $state<Direction>('down');
	let talking = $state(false);
	let seen = $state(false);
	/** The run that is allowed to go on. A new number stops the old one. */
	let turn = 0;
	/** Tells a pause to end early */
	let nudge: (() => void) | undefined;
	let wanted = false;
	let nextWords = 0;
	/** He has already said something that he keeps saying */
	let met = false;

	const between = (low: number, high: number) => low + Math.random() * (high - low);
	const pause = (ms: number) =>
		new Promise<void>((done) => {
			const timer = setTimeout(done, ms);
			nudge = () => {
				clearTimeout(timer);
				done();
			};
		});

	/** Where he is now, from 0 to 1, also in the middle of a walk */
	function place() {
		const room = rail.offsetWidth;
		if (!room) return home;
		const x = new DOMMatrix(getComputedStyle(rail).transform).m41;
		return Math.min(1, Math.max(0, x / room));
	}

	const put = (at: number) => rail.style.setProperty('transform', `translateX(${at * 100}%)`);

	async function walk(to: number, speed = 1) {
		const from = place();
		const distance = Math.abs(to - from) * rail.offsetWidth;
		if (distance < 4) return;
		facing = to > from ? 'right' : 'left';
		put(to);
		const going = rail.animate(
			{ transform: [`translateX(${from * 100}%)`, `translateX(${to * 100}%)`] },
			{
				duration: Math.max(500, (distance / (rail.parentElement!.offsetHeight * speed)) * 1000),
				easing: 'cubic-bezier(0.35, 0, 0.65, 1)'
			}
		);
		await going.finished.catch(() => {});
		facing = 'down';
	}

	/** Stops him where he is */
	function halt() {
		if (!rail) return;
		const at = place();
		for (const a of rail.getAnimations()) a.cancel();
		put(at);
	}

	/** The bubble stays inside the nearest box with data-bounds, with its tail over him */
	function placeBubble() {
		const box = (track.closest('[data-bounds]') ?? track).getBoundingClientRect();
		const start = track.getBoundingClientRect().left;
		const size = rail.parentElement!.offsetHeight;
		const middle = place() * rail.offsetWidth + size * 0.53;
		const width = bubble.offsetWidth;
		const low = box.left - start + 8;
		const high = Math.max(low, box.right - start - width - 8);
		const left = Math.min(high, Math.max(low, middle - width / 2));
		bubble.style.setProperty('left', `${left}px`);
		bubble.style.setProperty('--tail', `${Math.min(width - 16, Math.max(16, middle - left))}px`);
	}

	async function speak(mine: number) {
		const words = say?.();
		if (!words) return;
		// A little rumble, and out it comes
		mood = 'cleaning';
		await pause(700);
		if (mine !== turn) return;
		mood = 'happy';
		void mascot.jump(1, 14);
		// eslint-disable-next-line svelte/no-dom-manipulating -- Svelte puts nothing in the bubble
		bubble.replaceChildren(words);
		placeBubble();
		talking = true;
		const time = 3500 + (bubble.textContent?.length ?? 0) * 65;
		await pause(time);
		// Someone is still reading
		while (mine === turn && bubble.matches(':hover')) await pause(400);
		talking = false;
		if (mine === turn) mood = 'ready';
	}

	async function live() {
		const mine = ++turn;
		nextWords ||= performance.now() + first * 1000;
		await tick();
		while (mine === turn) {
			// Hidden by its parent, such as the hero behind the splash screen
			if (!track.checkVisibility({ visibilityProperty: true })) {
				nextWords = performance.now() + first * 1000;
				await pause(500);
				continue;
			}
			if (say && (wanted || performance.now() > nextWords)) {
				wanted = false;
				await speak(mine);
				nextWords = performance.now() + between(...gap) * 1000;
				continue;
			}
			const luck = Math.random();
			if (luck < 0.62) {
				const from = place();
				// Not a step on the spot
				let to = Math.random();
				if (Math.abs(to - from) < 0.25) to = from < 0.5 ? from + 0.4 : from - 0.4;
				await walk(to);
			} else if (luck < 0.76) await mascot.spin();
			else if (luck < 0.88) await mascot.jump();
			else {
				mood = 'thinking';
				await pause(1400);
				if (mine === turn) mood = 'ready';
			}
			if (mine === turn && !wanted) await pause(between(500, 1800));
		}
	}

	function stop() {
		turn++;
		nudge?.();
		halt();
		talking = false;
		mood = 'ready';
		facing = 'down';
	}

	/** Stands at home and says one thing until something else is wanted */
	function stay(words: string) {
		const mine = ++turn;
		const calm = settings.reduceMotion;
		void (async () => {
			if (calm) put(home);
			else await walk(home, 2);
			await pause(met ? 350 : 1300);
			if (mine !== turn) return;
			met = true;
			mood = 'happy';
			void mascot.jump(1, 14);
			// eslint-disable-next-line svelte/no-dom-manipulating -- Svelte puts nothing in the bubble
			bubble.replaceChildren(words);
			placeBubble();
			talking = true;
		})();
		return stop;
	}

	$effect(() => {
		if (rest) void walk(home, 3);
		else if (hold) return untrack(() => stay(hold));
		else if (seen && !settings.reduceMotion) {
			void live();
			return stop;
		}
	});

	onMount(() => {
		put(home);
		const watch = new IntersectionObserver(([entry]) => (seen = entry.isIntersecting), {
			threshold: 0.6
		});
		watch.observe(track);
		// Moves for the pointer only. Nothing here is needed, so it is not a button.
		const hover = () => {
			if (!talking) void mascot.jump();
		};
		const click = () => {
			study.pat();
			if (!say || talking || settings.reduceMotion) return void mascot.spin();
			wanted = true;
			halt();
			nudge?.();
		};
		const hush = () => nudge?.();
		const him = rail.firstElementChild!;
		him.addEventListener('pointerenter', hover);
		him.addEventListener('click', click);
		bubble.addEventListener('click', hush);
		return () => {
			watch.disconnect();
			turn++;
			nudge?.();
		};
	});
</script>

<svelte:window onresize={() => hold && talking && placeBubble()} />

<div class="track" class:chatty={say || hold} aria-hidden="true" bind:this={track}>
	<div class="room">
		<div class="rail" bind:this={rail}>
			<div class="him"><Mascot {mood} {facing} bind:this={mascot} /></div>
		</div>
	</div>
	<div class="bubble" class:talking inert={!talking} bind:this={bubble}></div>
</div>

<style>
	.track {
		position: relative;
		pointer-events: none;
	}

	/* As wide as the track without him, so 100% of it is the right end */
	.room {
		height: calc(var(--mascot, 60px) * 0.935);
		margin-right: var(--mascot, 60px);
	}

	.rail {
		width: 100%;
		transform: translateX(50%);
	}

	.him {
		width: var(--mascot, 60px);
		pointer-events: auto;
	}

	.chatty .him {
		cursor: pointer;
	}

	.bubble {
		position: absolute;
		bottom: calc(100% + 12px);
		left: 0;
		z-index: 3;
		width: max-content;
		max-width: var(--bubble, min(360px, 76vw));
		padding: 9px 13px;
		border: 1px solid var(--line-control);
		border-radius: var(--radius);
		background: var(--surface);
		color: var(--ink);
		font-size: var(--text-small);
		font-weight: 500;
		line-height: 1.4;
		text-align: left;
		box-shadow: var(--shadow-lift);
		opacity: 0;
		visibility: hidden;
		transform: translateY(26px) scale(0.2);
		transform-origin: var(--tail, 50%) 100%;
		transition:
			opacity var(--dur-hover) ease,
			transform var(--dur-play) var(--spring),
			visibility 0s var(--dur-play);
	}

	.talking {
		opacity: 1;
		visibility: visible;
		transform: none;
		pointer-events: auto;
		transition-delay: 0s;
	}

	/* The tail is a turned square with two borders */
	.bubble::after {
		content: '';
		position: absolute;
		top: 100%;
		left: var(--tail, 50%);
		width: 10px;
		height: 10px;
		margin: -5px 0 0 -5px;
		border: solid var(--line-control);
		border-width: 0 1px 1px 0;
		background: var(--surface);
		transform: rotate(45deg);
	}

	@media print {
		.track {
			display: none;
		}
	}
</style>
