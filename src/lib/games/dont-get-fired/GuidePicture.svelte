<script lang="ts">
	/** The pictures of the How to play guide */
	import Office from '../art/Office.svelte';
	import Person from '../art/Person.svelte';
	import Stamp from '../art/Stamp.svelte';

	let { scene }: { scene: number | 'win' | 'lose' } = $props();
	const choices = [
		['The type', 'Classification'],
		['The model', 'Decision tree'],
		['The reason', 'It explains itself']
	];
</script>

{#if typeof scene === 'number'}
	<svg viewBox="0 0 400 250" aria-hidden="true" focusable="false">
		{#if scene === 0}
			<g transform="translate(-22,0) scale(0.926)"><Office boss="calm" analyst="calm" /></g>
		{:else if scene === 1}
			<rect class="wall" width="400" height="250" />
			<g transform="translate(62,190) scale(0.95)">
				<Person who="analyst" mood="thinking" />
			</g>
			{#each choices as [name, example], i (name)}
				<g transform={`translate(136,${18 + i * 74})`}>
					<rect class="card" width="250" height="62" rx="4" />
					<circle class="place" cx="31" cy="31" r="17" />
					<text class="number" x="31" y="37" text-anchor="middle">{i + 1}</text>
					<text class="name" x="62" y="27">{name}</text>
					<text x="62" y="49">{example}</text>
				</g>
			{/each}
		{:else}
			<rect class="half good" width="200" height="250" />
			<rect class="half bad" x="200" width="200" height="250" />
			<g transform="translate(100,150) scale(0.72)"><Person who="boss" mood="happy" /></g>
			<g transform="translate(300,150) scale(0.72)"><Person who="boss" mood="angry" /></g>
			<g transform="translate(100,168)"><Stamp verdict="approved" /></g>
			<g transform="translate(300,168)"><Stamp verdict="rejected" /></g>
			<text class="money up" x="100" y="230" text-anchor="middle">You earn ₹</text>
			<text class="money down" x="300" y="230" text-anchor="middle">−₹2 lakh</text>
		{/if}
	</svg>
{:else}
	<svg viewBox="0 0 400 150" aria-hidden="true" focusable="false">
		<g transform="translate(34,-4) scale(0.69)">
			{#if scene === 'win'}
				<Office boss="happy" analyst="happy" />
			{:else}
				<Office boss="angry" fired />
			{/if}
		</g>
	</svg>
{/if}

<style>
	.wall {
		fill: var(--second-tint);
	}
	.card {
		fill: var(--surface);
	}
	.place {
		fill: var(--second-strong);
	}
	text {
		fill: var(--ink);
		font-size: 17px;
	}
	.name,
	.number,
	.money {
		font-weight: 700;
	}
	.number {
		fill: var(--on-strong);
	}
	.half.good {
		fill: var(--correct-tint);
	}
	.half.bad {
		fill: var(--incorrect-tint);
	}
	.money {
		font-size: 23px;
	}
	.up {
		fill: var(--correct);
	}
	.down {
		fill: var(--incorrect);
	}
</style>
