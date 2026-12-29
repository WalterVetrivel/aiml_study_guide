<svelte:options namespace="svg" />

<script lang="ts">
	/** One room of the house in Dust Duty, 200 by 170. The robot stands near (100, 132). */
	import type { RoomKind } from '../types';

	interface Props {
		kind: RoomKind;
		/** 0 is clean, 2 is very dirty */
		dirt?: 0 | 1 | 2;
		/** The robot cannot see this room */
		dark?: boolean;
		/** A dark room that the robot remembers */
		visited?: boolean;
	}

	let { kind, dirt = 0, dark = false, visited = false }: Props = $props();
	const cool = $derived(['kitchen', 'bathroom', 'study', 'store'].includes(kind));
</script>

<g class="room">
	<rect class={['wall', cool && 'cool']} width="200" height="66" />
	<rect class={['floor', cool && 'cool']} y="66" width="200" height="104" />
	{#if cool}
		<path class="tiles" d="M0 100H200M0 135H200M50 66V170M100 66V170M150 66V170" />
	{:else}
		<path
			class="tiles"
			d="M0 92H200M0 118H200M0 144H200M60 66V92M140 92V118M50 118V144M120 144V170"
		/>
	{/if}
	<rect class="skirting" y="62" width="200" height="5" />

	{#if kind === 'living'}
		<ellipse class="rug" cx="100" cy="134" rx="74" ry="26" />
		<rect class="frame" x="24" y="12" width="36" height="26" /><path
			class="hill"
			d="M27 35l10 -13 8 8 5 -5 7 10z"
		/>
		<path class="sofa-back" d="M66 40a8 8 0 0 1 8 -8h60a8 8 0 0 1 8 8v34H66z" />
		<path class="sofa" d="M56 56a8 8 0 0 1 16 0v8h64v-8a8 8 0 0 1 16 0v34H56z" />
		<path class="seam" d="M104 64V80M72 80H136" />
		<path class="pole" d="M174 88V38M164 88H184" /><path class="lamp" d="M162 40l6 -20h12l6 20z" />
	{:else if kind === 'kitchen'}
		<rect class="cupboard" x="14" y="8" width="74" height="26" /><path class="seam" d="M51 8V34" />
		<rect class="wood" x="12" y="56" width="118" height="34" /><rect
			class="top"
			x="8"
			y="50"
			width="126"
			height="8"
		/>
		<path class="seam" d="M51 60V88M90 60V88" />
		<rect class="metal" x="96" y="60" width="30" height="24" /><rect
			class="dark"
			x="100"
			y="68"
			width="22"
			height="13"
		/>
		<path class="metal" d="M98 50v-10h26v10z" /><path class="pole" d="M124 43h9" /><path
			class="steam"
			d="M106 34q-4 -5 0 -10M116 34q-4 -5 0 -10"
		/>
		<rect class="fridge" x="146" y="10" width="42" height="82" rx="4" /><path
			class="seam"
			d="M146 40H188M153 26V34M153 48V62"
		/>
	{:else if kind === 'bedroom'}
		<rect class="window" x="22" y="10" width="40" height="34" /><path
			class="bar"
			d="M42 10V44M22 27H62"
		/><circle class="moon" cx="52" cy="19" r="4" />
		<rect class="wood" x="82" y="26" width="92" height="40" rx="6" />
		<rect class="sheet" x="86" y="48" width="84" height="46" rx="5" /><rect
			class="pillow"
			x="94"
			y="50"
			width="28"
			height="13"
			rx="5"
		/><rect class="pillow" x="133" y="50" width="28" height="13" rx="5" />
		<path class="sofa" d="M86 70h84v26H86z" /><rect
			class="wood"
			x="50"
			y="66"
			width="24"
			height="24"
		/><circle class="knob" cx="62" cy="78" r="2.5" />
	{:else if kind === 'study'}
		<rect class="wood" x="12" y="10" width="54" height="80" /><path
			class="shelf"
			d="M16 16h46v18H16zM16 39h46v18H16zM16 62h46v22H16z"
		/>
		<path class="book-1" d="M19 19h6v15h-6zM43 42h7v15h-7zM20 67h6v17h-6z" /><path
			class="book-2"
			d="M27 22h7v12h-7zM19 45h6v12h-6zM34 65h8v19h-8z"
		/><path class="book-3" d="M37 18h5v16h-5zM27 41h6v16h-6zM45 70h6v14h-6z" />
		<path class="wood" d="M88 62h96v8H88z" /><path class="pole" d="M94 70V92M178 70V92" />
		<rect class="dark" x="112" y="30" width="46" height="28" rx="2" /><path
			class="line"
			d="M118 50l9 -8 8 5 15 -11"
		/><path class="pole" d="M135 58V62" />
	{:else if kind === 'dining'}
		<rect class="frame" x="76" y="10" width="48" height="26" /><circle
			class="fruit"
			cx="92"
			cy="25"
			r="6"
		/><circle class="fruit-2" cx="106" cy="24" r="7" />
		<path class="wood-dark" d="M44 48h20v40H44zM136 48h20v40h-20z" />
		<ellipse class="wood" cx="100" cy="72" rx="50" ry="14" /><path
			class="pole-wood"
			d="M100 86V98M86 100H114"
		/>
		<ellipse class="plate" cx="80" cy="70" rx="10" ry="4" /><ellipse
			class="plate"
			cx="120"
			cy="70"
			rx="10"
			ry="4"
		/><path class="vase" d="M96 70l-2 -14h12l-2 14z" /><path
			class="leaf"
			d="M100 57q-12 -8 -8 -18q10 4 8 18q0 -14 10 -16q2 12 -10 16z"
		/>
	{:else if kind === 'bathroom'}
		<circle class="mirror" cx="44" cy="26" r="16" /><path
			class="plate"
			d="M24 52h40q-2 16 -20 16t-20 -16z"
		/><path class="pole" d="M44 68V90M44 52v-6h6" />
		<path class="plate" d="M88 54h98v12q0 24 -20 24h-58q-20 0 -20 -24z" /><path
			class="water"
			d="M94 54h86v5H94z"
		/><circle class="bubble" cx="112" cy="50" r="6" /><circle
			class="bubble"
			cx="122"
			cy="47"
			r="8"
		/><circle class="bubble" cx="133" cy="51" r="5" />
		<path class="pole" d="M174 54V34h-10v6" />
	{:else if kind === 'hall'}
		<rect class="wood-dark" x="74" y="6" width="52" height="82" /><rect
			class="wood"
			x="79"
			y="11"
			width="42"
			height="77"
		/><path class="seam" d="M86 18h28v24H86zM86 50h28v28H86z" /><circle
			class="knob"
			cx="116"
			cy="50"
			r="3"
		/>
		<path class="pole" d="M30 88V18M20 90H40M22 24l8 6 8 -6" /><path
			class="sofa"
			d="M22 28h16l3 34H19z"
		/>
		<path class="umbrella" d="M158 90l5 -46 5 46z" /><path class="pole" d="M163 44V36" /><path
			class="metal"
			d="M150 74h26l-3 18h-20z"
		/>
	{:else if kind === 'balcony'}
		<rect class="window" width="200" height="62" /><circle
			class="moon"
			cx="158"
			cy="20"
			r="9"
		/><path class="hill" d="M0 62V48q40 -26 84 -4q50 -28 116 2v16z" />
		<path
			class="rail"
			d="M0 40H200M12 40V66M36 40V66M60 40V66M84 40V66M108 40V66M132 40V66M156 40V66M180 40V66"
		/>
		{#each [34, 164] as x (x)}
			<path
				class="leaf"
				d={`M${x} 72q-24 -6 -20 -28q18 4 20 26q-2 -26 14 -36q12 20 -12 38z`}
			/><path class="pot" d={`M${x - 15} 70h30l-4 22h-22z`} />
		{/each}
	{:else}
		<path class="wood" d="M20 44h46v46H20zM74 58h36v32H74zM28 14h34v28H28z" /><path
			class="tape"
			d="M39 44h8v46h-8zM88 58h7v32h-7zM41 14h7v28h-7z"
		/>
		<path class="pole-wood" d="M146 88L160 16" /><path
			class="broom"
			d="M136 86l18 4 -4 -26 -9 -2z"
		/><path class="metal" d="M164 64h26l-4 26h-18z" /><path class="pole" d="M164 64q13 -22 26 0" />
	{/if}

	{#if dirt}
		<path class="dust" d="M30 124q8 -12 20 -5q14 -3 12 9q-4 10 -18 7q-16 2 -14 -11z" /><path
			class="dust-light"
			d="M40 122q6 -5 11 0M36 130q8 4 14 0"
		/>
		<path class="crumb" d="M72 150h4v4h-4zM22 148h3v3h-3zM150 110h4v3h-4z" />
	{/if}
	{#if dirt === 2}
		<path class="dust" d="M142 142q6 -14 22 -8q18 -2 14 12q-6 12 -20 8q-18 2 -16 -12z" /><path
			class="dust-light"
			d="M152 140q8 -6 14 0M150 149q8 4 16 0"
		/>
		<path class="crumb" d="M124 156h4v4h-4zM184 122h4v4h-4zM96 112h3v3h-3z" /><path
			class="stain"
			d="M104 158q10 -6 18 0t-4 6q-16 2 -14 -6z"
		/>
	{/if}
	{#if dark}
		<rect class="night" width="200" height="170" />
		{#if visited}
			<path class="tick" d="M84 86L96 98L118 72" />
		{:else}
			<text x="100" y="104" text-anchor="middle">?</text>
		{/if}
	{/if}
	<rect class="edge" width="200" height="170" />
</g>

<style>
	.wall {
		fill: var(--first-tint);
	}
	.wall.cool {
		fill: var(--second-tint);
	}
	.floor {
		fill: var(--surface-muted);
	}
	.tiles,
	.seam {
		fill: none;
		stroke: var(--art-outline);
		stroke-width: 1.5;
		opacity: 0.16;
	}
	.seam {
		stroke-width: 2;
		opacity: 0.35;
	}
	.skirting {
		fill: var(--surface);
	}
	.rug {
		fill: var(--hill-1);
	}
	.frame,
	.sheet,
	.plate,
	.fridge,
	.top {
		fill: var(--art-white);
	}
	.window {
		fill: var(--sky);
	}
	.moon {
		fill: var(--day-star);
	}
	.bar,
	.rail {
		fill: none;
		stroke: var(--art-white);
		stroke-width: 4;
	}
	.hill {
		fill: var(--hill-2);
	}
	.sofa {
		fill: var(--folder-first-front);
	}
	.sofa-back,
	.umbrella {
		fill: var(--folder-first-back);
	}
	.pole,
	.pole-wood,
	.steam,
	.line {
		fill: none;
		stroke: var(--art-metal-dark);
		stroke-linecap: round;
		stroke-width: 4;
	}
	.pole-wood {
		stroke: var(--art-wood-dark);
		stroke-width: 6;
	}
	.steam,
	.line {
		stroke: var(--art-metal);
		stroke-width: 3;
	}
	.line {
		stroke: var(--art-lamp);
	}
	.lamp,
	.tape,
	.knob {
		fill: var(--art-lamp);
	}
	.cupboard {
		fill: var(--folder-second-front);
	}
	.wood {
		fill: var(--art-wood);
	}
	.wood-dark,
	.pot {
		fill: var(--art-wood-dark);
	}
	.metal,
	.mirror {
		fill: var(--art-metal);
	}
	.dark,
	.shelf {
		fill: var(--art-visor);
	}
	.pillow {
		fill: var(--second-tint);
	}
	.book-1 {
		fill: var(--first-strong);
	}
	.book-2 {
		fill: var(--art-lamp);
	}
	.book-3 {
		fill: var(--art-water);
	}
	.fruit {
		fill: var(--art-alarm);
	}
	.fruit-2,
	.broom {
		fill: var(--art-samosa);
	}
	.vase,
	.water {
		fill: var(--art-water);
	}
	.bubble {
		fill: var(--art-white);
		stroke: var(--art-water);
	}
	.leaf {
		fill: var(--art-leaf);
	}
	.dust,
	.crumb {
		fill: var(--art-dust);
	}
	.stain {
		fill: var(--art-wood-dark);
	}
	.dust-light {
		fill: none;
		stroke: var(--art-dust-light);
		stroke-linecap: round;
		stroke-width: 3;
	}
	.night {
		fill: var(--art-visor);
		opacity: 0.93;
	}
	text {
		fill: var(--art-metal);
		font-size: 52px;
		font-weight: 700;
	}
	.edge {
		fill: none;
		stroke: var(--surface);
		stroke-width: 6;
	}
	.tick {
		fill: none;
		stroke: var(--art-lamp);
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-width: 9;
	}
</style>
