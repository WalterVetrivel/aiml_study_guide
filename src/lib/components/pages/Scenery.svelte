<script lang="ts" module>
	/** Stars in the same places every time. SVG attributes, because the site's security policy blocks inline styles. */
	let greeted = false;
	let seed = 7;
	const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
	const stars = Array.from({ length: 70 }, () => ({
		x: `${(random() * 100).toFixed(1)}%`,
		y: `${(random() * 72).toFixed(1)}%`,
		r: (0.5 + random() * 1.1).toFixed(2)
	}));
	/**
	 * Stars twinkle in groups, each in a picture of its own. The browser can fade a whole
	 * picture without drawing it again, but a single star makes it draw the scene every time.
	 */
	const GROUPS = 4;
	const sky = Array.from({ length: GROUPS }, (_, g) => stars.filter((_, i) => i % GROUPS === g));

	/** Paper bits for each theme: leaves in autumn, petals in summer, snow in winter */
	const seasons = {
		sunset: {
			size: 13,
			corners: '0 80% 0 80%',
			tones: ['--first-strong', '--hill-2', '--day-star', '--second-strong', '--hill-3']
		},
		meadow: {
			size: 11,
			corners: '80% 0 80% 80%',
			tones: ['--hill-3', '--day-star', '--surface', '--second-strong', '--hill-4']
		},
		sky: {
			size: 8,
			corners: '50%',
			tones: ['--surface', '--night-star', '--hill-1', '--first-strong', '--surface']
		}
	};
</script>

<script lang="ts">
	/**
	 * The paper landscape of the splash screen and of the home page: hills, a search tree,
	 * and a sun and moon that trade places. The splash has the wide view. `landed` gives the
	 * view of the hero, and with `flying` every part glides from the one to the other.
	 * Decorative only.
	 */
	import { untrack } from 'svelte';
	import { settings } from '#lib/stores/settings.svelte';
	import { bag } from '#lib/components/mascot/bag';
	import { facts } from '#lib/components/mascot/facts';
	import { student } from '#lib/stores/student.svelte';
	import Wanderer from '#lib/components/mascot/Wanderer.svelte';
	import { hills } from './hills';
	import { branches, goal, nodes, trail } from './searchTree';

	interface Props {
		landed?: boolean;
		flying?: boolean;
		/** Builds the picture up when it first shows */
		play?: boolean;
		/** The mascot says a fact about AI now and then */
		talks?: boolean;
		/** The mascot stands still and keeps saying this */
		words?: string;
	}

	let { landed = false, flying = false, play = false, talks = false, words }: Props = $props();
	const nextFact = bag(() => facts);
	/** He says hello first, once in each visit to the site */
	function fact() {
		if (greeted) return nextFact();
		greeted = true;
		const hello = student.name ? `Hi, ${student.name}.` : 'Hi, I’m Rob the Robot Vacuum.';
		return `${hello} Tap me for a fact about AI.`;
	}
	let scene: HTMLElement;
	let tree: SVGSVGElement;
	let wheel: HTMLElement;
	let meteor: SVGSVGElement;

	export const element = () => scene;

	/** Makes everything that is still arriving arrive soon */
	export function hurry() {
		for (const a of scene.getAnimations({ subtree: true })) {
			if (a.effect?.getComputedTiming().iterations !== Infinity) a.updatePlaybackRate(4);
		}
	}

	/** Paper bits fly from the goal and fall */
	function burst(count: number) {
		if (settings.reduceMotion || !scene.checkVisibility({ visibilityProperty: true })) return;
		const { size, corners, tones } = seasons[settings.palette] ?? seasons.sunset;
		const box = tree.getBoundingClientRect();
		const frame = scene.getBoundingClientRect();
		const scale = box.height / 560;
		const x = box.left + goal.x * scale - frame.left;
		const y = box.top + goal.y * scale - frame.top;
		const reach = Math.min(frame.height, 380);
		for (let i = 0; i < count; i++) {
			const bit = document.createElement('i');
			const side = size * (0.7 + Math.random() * 0.6);
			Object.assign(bit.style, {
				position: 'absolute',
				left: '0',
				top: '0',
				width: `${side}px`,
				height: `${side}px`,
				borderRadius: corners,
				background: `var(${tones[i % tones.length]})`
			});
			// eslint-disable-next-line svelte/no-dom-manipulating -- each bit removes itself, and Svelte does not know it
			scene.append(bit);
			const angle = Math.random() * Math.PI * 2;
			const push = (0.16 + Math.random() * 0.36) * reach;
			const dx = Math.cos(angle) * push;
			const dy = Math.sin(angle) * push * 0.8 - 30;
			const spin = 200 + Math.random() * 500;
			const fall = bit.animate(
				[
					{
						transform: `translate(${x}px, ${y}px) scale(0)`,
						opacity: 1,
						easing: 'cubic-bezier(0.1, 0.8, 0.3, 1)'
					},
					{
						transform: `translate(${x + dx}px, ${y + dy}px) rotate(${spin / 2}deg)`,
						opacity: 1,
						offset: 0.35,
						easing: 'cubic-bezier(0.4, 0, 0.9, 0.7)'
					},
					{
						transform: `translate(${x + dx * 1.35}px, ${y + dy + frame.height * 0.7}px) rotate(${spin}deg)`,
						opacity: 0
					}
				],
				{ duration: 1500 + Math.random() * 900 }
			);
			fall.onfinish = () => bit.remove();
		}
	}

	/** Runs `change` when the value changes, but not at the start */
	function onChange<T>(value: () => T, change: (now: T) => void) {
		let last = untrack(value);
		$effect(() => {
			const now = value();
			if (now === last) return;
			last = now;
			if (!untrack(() => settings.reduceMotion)) untrack(() => change(now));
		});
	}

	// The wheel always turns the same way, so the sun sets where the moon has set
	onChange(
		() => settings.theme,
		(theme) => {
			const from = theme === 'dark' ? 0 : 180;
			wheel.animate(
				{ rotate: [`${from}deg`, `${from + 180}deg`] },
				{ duration: 1100, easing: 'cubic-bezier(0.45, 0, 0.2, 1)' }
			);
			if (theme === 'dark')
				meteor.animate(
					[
						{ opacity: 0, transform: 'translateX(-140px)' },
						{ opacity: 1, offset: 0.3 },
						{ opacity: 0, transform: 'translateX(320px)' }
					],
					{ duration: 900, delay: 800, easing: 'ease-in' }
				);
		}
	);

	// Each sheet of paper dips behind the next one and comes back in its new colour
	onChange(
		() => settings.palette,
		() => {
			[...scene.querySelectorAll('.colour')]
				.reverse()
				.forEach((hill, i) =>
					hill.animate(
						[
							{ transform: 'none' },
							{ transform: `translateY(${34 - i * 4}%)`, offset: 0.42 },
							{ transform: 'none' }
						],
						{ duration: 760, delay: i * 70, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' }
					)
				);
			setTimeout(() => scene?.isConnected && burst(18), 260);
		}
	);

	/** Near layers move further than far ones, which gives the picture depth */
	function followPointer(e: PointerEvent) {
		if (e.pointerType !== 'mouse' || settings.reduceMotion) return;
		const across = (e.clientX / innerWidth - 0.5) * Math.min(1, scene.clientHeight / 420);
		for (const layer of scene.querySelectorAll<SVGElement>('[data-depth]')) {
			layer.style.setProperty('--shift', `${(-across * Number(layer.dataset.depth)).toFixed(1)}px`);
		}
	}
</script>

<svelte:window onpointermove={followPointer} />

{#snippet hill(d: string, n: number, depth: number)}
	<svg
		class="hill colour layer h{n}"
		data-depth={depth}
		viewBox="0 0 1100 440"
		preserveAspectRatio="none"
	>
		<path {d} />
	</svg>
{/snippet}

<div
	class="scene"
	class:landed
	class:flying
	class:play
	aria-hidden="true"
	data-bounds
	bind:this={scene}
>
	<div class="stars">
		{#each sky as group, g (g)}
			<svg class="b{g}">
				{#each group as s, i (i)}<circle cx={s.x} cy={s.y} r={s.r} />{/each}
			</svg>
		{/each}
	</div>
	<svg class="meteor" viewBox="0 0 130 2" bind:this={meteor}><path d="M0 1L130 0V2z" /></svg>
	<div class="wheel" bind:this={wheel}>
		<div class="orbit">
			<div class="orb sun"></div>
			<div class="orb moon"></div>
		</div>
	</div>
	{#each ['a', 'b', 'c'] as cloud (cloud)}
		<svg class="cloud {cloud}" viewBox="0 0 170 60">
			<path d="M22 60a20 20 0 0 1 2-40 34 34 0 0 1 62-8 26 26 0 0 1 40 12 18 18 0 0 1 22 36z" />
		</svg>
	{/each}
	{@render hill(hills[0], 1, 10)}
	{@render hill(hills[1], 2, 18)}
	{@render hill(hills[2], 3, 26)}
	<svg class="tree layer" data-depth="34" viewBox="0 0 720 560" bind:this={tree}>
		<path class="limb trunk" pathLength="1" d="M360 580V442" stroke-width="24" />
		{#each branches as b (b.d)}
			<path class="limb i{b.turn}" pathLength="1" d={b.d} stroke-width={b.width} />
		{/each}
		{#each trail as t (t.d)}
			<path class="trail i{t.step}" pathLength="1" d={t.d} stroke-width={t.width} />
		{/each}
		<circle class="ring halo" cx={goal.x} cy={goal.y} r={goal.r} />
		{#each nodes as n (n.name)}
			{@const text = { x: n.x, y: n.y + n.r * 0.3, 'font-size': n.r * 0.86 }}
			<g class="knot i{Math.max(0, n.parentTurn)}" class:first={!n.parent}>
				<circle class="disc" cx={n.x} cy={n.y} r={n.r} />
				<circle class="rim" cx={n.x} cy={n.y} r={n.r - 4} />
				<text {...text}>{n.name}</text>
				{#if n.back >= 0}
					<g class="lit i{n.back}" onanimationstart={n.back === 0 ? () => burst(30) : undefined}>
						<circle class="disc" cx={n.x} cy={n.y} r={n.r} />
						<circle class="rim" cx={n.x} cy={n.y} r={n.r - 4} />
						<text {...text}>{n.name}</text>
					</g>
				{/if}
			</g>
			{#if n.name !== 'N'}<circle class="ring scan i{n.turn}" cx={n.x} cy={n.y} r={n.r} />{/if}
		{/each}
	</svg>
	{@render hill(hills[3], 4, 44)}
	<!-- The nearest hill is the page itself, with the words of the splash on it -->
	<svg class="hill front" viewBox="0 0 1100 74" preserveAspectRatio="none">
		<path d="M0 46C180 6 360 8 560 34S920 66 1100 30V74H0z" />
	</svg>
	<div class="lawn">
		<Wanderer say={talks ? fact : undefined} first={3} hold={words} rest={flying} />
	</div>
</div>

<style>
	/* Where things stand. They are registered, so that they can glide to the hero. */
	@property --tree {
		syntax: '<percentage>';
		inherits: true;
		initial-value: 76%;
	}
	@property --tree-size {
		syntax: '<number>';
		inherits: true;
		initial-value: 97;
	}
	@property --hills {
		syntax: '<percentage>';
		inherits: true;
		initial-value: 82%;
	}
	@property --sun-at {
		syntax: '<percentage>';
		inherits: true;
		initial-value: 23%;
	}
	@property --sun-high {
		syntax: '<number>';
		inherits: true;
		initial-value: 67;
	}

	@property --lawn {
		syntax: '<length>';
		inherits: true;
		initial-value: 14px;
	}

	.scene {
		--turn: 1100ms;
		--fade: 420ms;
		position: relative;
		width: 100%;
		height: 100%;
		overflow: clip;
		isolation: isolate;
		container-type: size;
		background: var(--sky);
		transition: background-color var(--turn) ease;
	}

	.scene > * {
		position: absolute;
	}

	svg {
		max-width: none;
	}

	.stars,
	.stars svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}

	.stars {
		fill: var(--night-star);
		opacity: 0;
		transition: opacity var(--turn) ease;
	}

	:global(:root[data-theme='dark']) .stars {
		opacity: 1;
	}

	.meteor {
		top: 12%;
		left: 34%;
		width: 130px;
		rotate: 24deg;
		fill: var(--night-star);
		opacity: 0;
	}

	/* The sun is at the top of a wheel and the moon at the bottom, behind the hills */
	.wheel {
		--orb: clamp(46px, 23cqh, 120px);
		--reach: calc(var(--sun-high) * 1cqh);
		top: 100%;
		left: var(--sun-at);
		width: 0;
		height: 0;
	}

	:global(:root[data-theme='dark']) .wheel {
		rotate: 180deg;
	}

	.orbit {
		position: absolute;
	}

	.orb {
		position: absolute;
		width: var(--orb);
		height: var(--orb);
		margin: calc(var(--orb) / -2);
		border-radius: 50%;
	}

	.sun {
		top: calc(var(--reach) * -1);
		background: var(--day-star);
		box-shadow:
			0 0 0 calc(var(--orb) * 0.2) color-mix(in srgb, var(--day-star) 34%, transparent),
			0 0 0 calc(var(--orb) * 0.46) color-mix(in srgb, var(--day-star) 16%, transparent);
	}

	.moon {
		top: var(--reach);
		overflow: hidden;
		background: var(--night-star);
	}

	.moon::before,
	.moon::after {
		content: '';
		position: absolute;
		inset: 52% 22% 22% 52%;
		border-radius: 50%;
		background: var(--night-mark);
	}

	.moon::after {
		inset: 24% 56% 56% 24%;
	}

	.cloud {
		width: clamp(80px, 11vw, 170px);
		fill: color-mix(in srgb, var(--surface) 82%, var(--sky));
		transition:
			translate var(--turn) var(--ease),
			opacity var(--turn) ease;
	}

	.a {
		top: 15%;
		left: 37%;
	}

	.b {
		top: 34%;
		left: 82%;
		scale: 0.74;
	}

	.c {
		top: 9%;
		left: 5%;
		scale: 0.6;
	}

	:global(:root[data-theme='dark']) .cloud {
		opacity: 0;
		translate: 90px 0;
	}

	.layer {
		translate: var(--shift, 0) 0;
		transition: translate 500ms var(--ease);
	}

	/* Wider than the picture, so that no edge shows when a hill moves */
	.hill {
		inset: auto -3% 0;
		width: 106%;
		height: var(--hills);
	}

	/* Each layer of paper casts a small shadow on the one behind it */
	.hill path {
		filter: drop-shadow(0 -2px 6px var(--shadow-paper));
		transition: fill var(--fade) ease;
	}

	.h1 path {
		fill: var(--hill-1);
		transition-delay: 260ms;
	}

	.h2 path {
		fill: var(--hill-2);
		transition-delay: 190ms;
	}

	.h3 path {
		fill: var(--hill-3);
		transition-delay: 120ms;
	}

	.h4 path {
		fill: var(--hill-4);
		transition-delay: 50ms;
	}

	.front {
		bottom: -1px;
		height: 74px;
	}

	.front path {
		fill: var(--paper);
	}

	.tree {
		left: var(--tree);
		bottom: 0;
		height: calc(var(--tree-size) * 1cqh);
		margin-left: calc(var(--tree-size) * -0.643cqh);
		aspect-ratio: 720 / 560;
		overflow: visible;
	}

	/* The mascot wanders on the nearest hill, under the tree */
	.lawn {
		--mascot: clamp(46px, 21cqh, 84px);
		--bubble: min(250px, 40cqw);
		left: var(--tree);
		bottom: var(--lawn);
		width: min(calc(var(--tree-size) * 1.15cqh), 46cqw);
		translate: -50% 0;
	}

	.limb,
	.trail {
		fill: none;
		stroke: var(--bark);
		stroke-linecap: round;
		transition: stroke var(--fade) ease;
	}

	.trail,
	.ring {
		stroke: var(--second-strong);
	}

	:global(:root[data-theme='dark']) :is(.trail, .ring, .lit .rim) {
		stroke: var(--second-ink);
	}

	.ring {
		fill: none;
		stroke-width: 4;
		opacity: 0;
		transform-box: fill-box;
		transform-origin: center;
	}

	.knot {
		transform-box: fill-box;
		transform-origin: center;
	}

	.knot circle {
		transition:
			fill var(--fade) ease,
			stroke var(--fade) ease;
	}

	.disc {
		fill: var(--surface);
		filter: drop-shadow(0 -1px 4px var(--shadow-paper));
	}

	.rim {
		fill: none;
		stroke: var(--first-ink);
		stroke-width: 2;
	}

	.lit .disc {
		fill: var(--second-strong);
	}

	.lit .rim {
		stroke: var(--second-tint);
	}

	text {
		font-family: var(--font-sans);
		font-weight: 700;
		text-anchor: middle;
	}

	.lit text {
		fill: var(--on-strong);
	}

	/* On a narrow splash the tree stands in the middle */
	@media (max-width: 860px) {
		.scene:not(.landed) {
			--tree: 50%;
			--sun-at: 16%;
		}

		.scene:not(.landed) .lawn {
			--bubble: min(270px, 70cqw);
		}

		.front {
			height: 34px;
		}
	}

	/* In the hero, to the right of its text */
	.landed {
		--tree: 79%;
		--sun-at: 54%;
		--lawn: 4px;
	}

	.landed .front {
		translate: 0 110%;
	}

	.landed .a {
		left: 60%;
		top: 13%;
	}

	.landed .b {
		left: 91%;
		top: 26%;
	}

	.landed .c {
		left: 44%;
		top: 32%;
	}

	/* On a phone the hero is tall, with its text above the picture */
	@media (max-width: 859px) {
		.landed {
			--tree: 71%;
			--tree-size: 38;
			--hills: 27%;
			--sun-at: 27%;
			--sun-high: 29;
		}

		.landed .lawn {
			--mascot: 44px;
			--bubble: min(230px, 64cqw);
			width: 46cqw;
		}

		.landed .wheel {
			--orb: 46px;
		}

		.landed .a {
			left: 42%;
			top: 65%;
		}

		.landed .b {
			left: 88%;
			top: 68%;
		}

		.landed .c {
			left: 5%;
			top: 62%;
		}
	}

	/* On the way from the splash to the hero. Splash.svelte moves the frame. */
	.flying {
		position: fixed;
		z-index: 2;
		border-radius: var(--radius);
		transition-property: --tree, --tree-size, --hills, --sun-at, --sun-high, --lawn;
		transition-duration: var(--dur-flight);
		transition-timing-function: var(--ease-flight);
	}

	.flying :is(.cloud, .hill) {
		transition-property: left, top, translate;
		transition-duration: var(--dur-flight);
		transition-timing-function: var(--ease-flight);
	}

	/* The picture builds up. Everything above is its end, so with less motion it is simply there. */
	.i0 {
		--i: 0;
	}
	.i1 {
		--i: 1;
	}
	.i2 {
		--i: 2;
	}
	.i3 {
		--i: 3;
	}
	.i4 {
		--i: 4;
	}
	.i5 {
		--i: 5;
	}
	.i6 {
		--i: 6;
	}
	.i7 {
		--i: 7;
	}
	.i8 {
		--i: 8;
	}
	.i9 {
		--i: 9;
	}
	.i10 {
		--i: 10;
	}
	.i11 {
		--i: 11;
	}
	.i12 {
		--i: 12;
	}
	.i13 {
		--i: 13;
	}

	:global(:root[data-motion='full']) .play {
		/* The search visits a node every 125 ms, and goes back a step every 240 ms */
		.orbit {
			animation: sun-up 1500ms cubic-bezier(0.2, 0.7, 0.2, 1) backwards;
		}

		.cloud {
			animation: show 900ms ease 700ms backwards;
		}

		.hill path {
			animation: hill-up 900ms cubic-bezier(0.16, 1, 0.3, 1) 60ms backwards;
		}

		.h2 path {
			animation-delay: 170ms;
		}

		.h3 path {
			animation-delay: 280ms;
		}

		.h4 path {
			animation-delay: 390ms;
		}

		.front path {
			animation-delay: 500ms;
		}

		.limb,
		.trail {
			stroke-dasharray: 1 1;
			animation: draw 360ms var(--ease) calc(1080ms + var(--i) * 125ms) backwards;
		}

		.trunk {
			animation-delay: 700ms;
		}

		.trail {
			animation-duration: 260ms;
			animation-delay: calc(2785ms + var(--i) * 240ms);
			animation-timing-function: linear;
		}

		.knot {
			animation: bud 420ms var(--spring) calc(1280ms + var(--i) * 125ms) backwards;
		}

		.first {
			animation-delay: 860ms;
		}

		.lit {
			animation: show 160ms ease calc(2785ms + var(--i) * 240ms) backwards;
		}

		.scan {
			animation: scan 520ms ease-out calc(1080ms + var(--i) * 125ms);
		}
	}

	/* Only at night, because the stars do not show by day */
	:global(:root[data-motion='full'][data-theme='dark']) .stars svg {
		animation: twinkle var(--beat) ease-in-out var(--from) infinite;
	}

	/* The scenery of the hero waits behind the splash screen */
	:global(:root[data-splash] .hero-art) .stars svg {
		animation-play-state: paused;
	}

	.b0 {
		--beat: 3400ms;
		--from: 0ms;
	}
	.b1 {
		--beat: 2600ms;
		--from: -900ms;
	}
	.b2 {
		--beat: 4300ms;
		--from: -2100ms;
	}
	.b3 {
		--beat: 5200ms;
		--from: -3700ms;
	}

	/* The goal answers the button of the splash */
	:global(:root[data-motion='full'] .splash:has(.enter:is(:hover, :focus-visible))) .halo {
		animation: beat 1300ms ease-out infinite;
	}

	:global(:root[data-motion='reduce']) .scene,
	:global(:root[data-motion='reduce']) .scene * {
		transition: none;
	}

	@keyframes sun-up {
		from {
			rotate: -100deg;
		}
	}

	@keyframes hill-up {
		from {
			transform: translateY(105%);
		}
	}

	@keyframes draw {
		from {
			stroke-dashoffset: 1;
		}
	}

	@keyframes bud {
		from {
			transform: scale(0);
		}
	}

	@keyframes show {
		from {
			opacity: 0;
		}
	}

	@keyframes scan {
		from {
			opacity: 0.95;
			transform: scale(0.7);
		}
		to {
			opacity: 0;
			transform: scale(1.9);
		}
	}

	@keyframes twinkle {
		50% {
			opacity: 0.25;
		}
	}

	@keyframes beat {
		from {
			opacity: 0.8;
			transform: scale(0.9);
		}
		70%,
		to {
			opacity: 0;
			transform: scale(2.1);
		}
	}
</style>
