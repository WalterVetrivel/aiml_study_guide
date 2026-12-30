<script lang="ts">
	/** The pictures of the How to play guide: the valley from the side */
	import Camp from '../art/Camp.svelte';
	import Hiker from '../art/Hiker.svelte';

	let { scene }: { scene: number | 'win' | 'lose' } = $props();

	/** The three learning rates: where the steps land */
	const rates = [
		{ name: 'Too small', x: 20, hops: [0, 10, 19, 27] },
		{ name: 'Good', x: 145, hops: [0, 32, 45, 50] },
		{ name: 'Too large', x: 270, hops: [22, 82, 8, 100] }
	];
	const bowl = (x: number) => 150 - 0.034 * (x - 50) ** 2;
	const hop = (list: number[]) =>
		list
			.map((x, i) => {
				if (!i) return `M${x} ${bowl(x)}`;
				const from = list[i - 1];
				return `Q${(from + x) / 2} ${Math.min(bowl(from), bowl(x)) - 14} ${x} ${bowl(x)}`;
			})
			.join('');
</script>

{#if typeof scene === 'number'}
	<svg viewBox="0 0 400 250" aria-hidden="true" focusable="false">
		<rect class="sky" width="400" height="250" />
		{#if scene === 0}
			<path class="land" d="M0 60Q90 80 160 150T300 212T400 170V250H0z" />
			<g transform="translate(290,214) scale(0.9)"><Camp /></g>
			<g class="fog">
				<circle cx="215" cy="150" r="46" /><circle cx="275" cy="130" r="56" />
				<circle cx="345" cy="150" r="58" /><circle cx="250" cy="200" r="42" />
				<circle cx="315" cy="205" r="48" /><circle cx="385" cy="200" r="46" />
			</g>
			<text x="296" y="172" text-anchor="middle">?</text>
			<g transform="translate(88,92) scale(0.78)"><Hiker pose="think" /></g>
		{:else if scene === 1}
			<path class="land" d="M0 90L400 210V250H0z" />
			<g transform="translate(110,124) scale(0.9)"><Hiker pose="stand" /></g>
			<path class="arrow" d="M150 118L282 158M262 138L284 159L255 166" />
			<text x="252" y="104" text-anchor="middle">α × slope</text>
		{:else if scene === 2}
			{#each rates as { name, x, hops } (name)}
				<g transform={`translate(${x},30)`}>
					<path class="land" d="M-10 28Q50 272 110 28V220H-10z" />
					<path class="hop" d={hop(hops)} />
					{#each hops as at, i (i)}<circle class="stop" cx={at} cy={bowl(at)} r="4.5" />{/each}
					<text class="small" x="50" y="196" text-anchor="middle">{name}</text>
				</g>
			{/each}
		{:else}
			<path class="land" d="M0 200Q200 160 400 200V250H0z" />
			{#each [62, 122, 182, 242, 302] as x, i (x)}
				<g transform={`translate(${x},196) scale(0.72)`}>
					<Hiker pose={(['wave', 'stand', 'think', 'shrug', 'wave'] as const)[i]} />
				</g>
			{/each}
			<path
				class="arrow"
				d="M70 84L96 98M128 84L150 104M190 82L196 108M250 84L276 92M310 84L330 104"
			/>
			<text x="200" y="44" text-anchor="middle">1, 4 or 8 guides?</text>
		{/if}
	</svg>
{:else}
	<svg viewBox="0 0 400 150" aria-hidden="true" focusable="false">
		<rect class="sky" width="400" height="150" />
		{#if scene === 'win'}
			<path class="land" d="M0 90Q200 170 400 90V150H0z" />
			<g transform="translate(150,126) scale(0.95)"><Hiker pose="cheer" /></g>
			<g transform="translate(245,126)"><Camp /></g>
		{:else}
			<path class="land" d="M0 60L150 120L190 150H0z" />
			<path class="hop" d="M60 60Q180 -30 268 56" />
			<g transform="translate(276,134) scale(0.8)"><Hiker pose="caught" /></g>
			<g class="fog"><circle cx="330" cy="140" r="34" /><circle cx="286" cy="152" r="26" /></g>
		{/if}
	</svg>
{/if}

<style>
	.sky {
		fill: var(--sky);
	}
	.land {
		fill: var(--art-leaf);
	}
	.fog {
		fill: var(--art-fog);
	}
	.arrow,
	.hop {
		fill: none;
		stroke: var(--second-ink);
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-width: 5;
	}
	.hop {
		stroke-dasharray: 5 7;
		stroke-width: 3;
	}
	.stop {
		fill: var(--ink);
	}
	text {
		fill: var(--ink);
		font-size: 24px;
		font-weight: 700;
	}
	.small {
		fill: var(--art-outline);
		font-size: 17px;
	}
</style>
