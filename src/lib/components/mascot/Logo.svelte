<script lang="ts">
	/** The mascot as the logo in the top bar. He jumps or spins now and then, and under the pointer. */
	import { onMount } from 'svelte';
	import { settings } from '#lib/stores/settings.svelte';
	import Mascot from './Mascot.svelte';
	import type { Moves } from './moves';

	let mascot: Moves;
	let mark: HTMLElement;
	let spins = false;

	/** A jump and a spin, in turn */
	function play() {
		if (spins) void mascot.spin();
		else void mascot.jump(1, 18);
		spins = !spins;
	}

	onMount(() => {
		// Under the pointer on any part of the link, also on the name of the site
		const link = mark.closest('a') ?? mark;
		link.addEventListener('pointerenter', play);
		return () => link.removeEventListener('pointerenter', play);
	});

	$effect(() => {
		if (settings.reduceMotion) return;
		let timer: ReturnType<typeof setTimeout>;
		const later = () => {
			timer = setTimeout(
				() => {
					if (!document.hidden) play();
					later();
				},
				14000 + Math.random() * 16000
			);
		};
		later();
		return () => clearTimeout(timer);
	});
</script>

<span class="mark" aria-hidden="true" bind:this={mark}><Mascot bind:this={mascot} /></span>

<style>
	/* A tile in the main colour, and the robot stands a little outside it */
	.mark {
		--mascot: 38px;
		display: grid;
		place-items: center;
		width: 44px;
		height: 40px;
		flex: none;
		border-radius: var(--radius);
		background: var(--second-tint);
	}
</style>
