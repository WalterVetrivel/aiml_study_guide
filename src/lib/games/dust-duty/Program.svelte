<script lang="ts">
	/** The cards of the robot. Chosen cards are in order at the top, and the rest wait below. */
	import { tick } from 'svelte';
	import { flip } from 'svelte/animate';
	import { ArrowRight, ChevronDown, ChevronUp, Plus, X } from '@lucide/svelte';
	import { settings } from '#lib/stores/settings.svelte';
	import { toCards } from './cards';

	interface Props {
		/** Ids of the cards of this level */
		cards: string[];
		chosen: string[];
		/** Only shows the program, with the card that decided this turn */
		running?: boolean;
		active?: number;
	}

	let { cards, chosen = $bindable(), running = false, active }: Props = $props();
	const program = $derived(toCards(chosen));
	const rest = $derived(toCards(cards.filter((id) => !chosen.includes(id))));
	let list: HTMLElement | undefined = $state();
	let news = $state('');
	const time = $derived({ duration: settings.reduceMotion ? 0 : 200 });

	/** A button can go away when it is used, so the keyboard moves to the same card */
	async function keep(id: string, button: string) {
		await tick();
		const card = list?.querySelector(`[data-card="${id}"]`);
		(
			card?.querySelector<HTMLElement>(`[data-do="${button}"]:not([disabled])`) ??
			card?.querySelector<HTMLElement>('button:not([disabled])')
		)?.focus({ preventScroll: true });
	}

	function add(id: string) {
		chosen = [...chosen, id];
		news = `Card added in place ${chosen.length}.`;
		void keep(id, 'remove');
	}

	function remove(id: string) {
		chosen = chosen.filter((x) => x !== id);
		news = 'Card removed.';
		void keep(id, 'add');
	}

	function move(id: string, by: -1 | 1) {
		const from = chosen.indexOf(id);
		const order = chosen.toSpliced(from, 1);
		order.splice(from + by, 0, id);
		chosen = order;
		news = `Card moved to place ${from + by + 1}.`;
		void keep(id, by < 0 ? 'up' : 'down');
	}
</script>

{#snippet words(card: (typeof program)[number])}
	<span class="words">
		<span><strong>If</strong> {card.when}</span>
		<ArrowRight size={14} aria-hidden="true" /><span class="visually-hidden">, then </span>
		<strong>{card.then}</strong>
	</span>
{/snippet}

<div class="cards" bind:this={list}>
	<div class="part">
		<h2>Your robot's cards</h2>
		{#if !running}<p>The robot reads from the top. The first card that matches decides.</p>{/if}
		{#if program.length}
			<ol>
				{#each program as card, i (card.id)}
					<li
						class={{ active: running && i === active }}
						data-card={card.id}
						animate:flip={time}
						aria-current={running && i === active ? 'step' : undefined}
					>
						<span class="place" aria-hidden="true">{i + 1}</span>
						{@render words(card)}
						{#if !running}
							<span class="moves">
								<button
									type="button"
									class="btn icon-only quiet"
									data-do="up"
									aria-label={`Move up: if ${card.when}, ${card.then}`}
									disabled={i === 0}
									onclick={() => move(card.id, -1)}
								>
									<ChevronUp size={18} aria-hidden="true" />
								</button>
								<button
									type="button"
									class="btn icon-only quiet"
									data-do="down"
									aria-label={`Move down: if ${card.when}, ${card.then}`}
									disabled={i === program.length - 1}
									onclick={() => move(card.id, 1)}
								>
									<ChevronDown size={18} aria-hidden="true" />
								</button>
								<button
									type="button"
									class="btn icon-only quiet"
									data-do="remove"
									aria-label={`Remove: if ${card.when}, ${card.then}`}
									onclick={() => remove(card.id)}
								>
									<X size={18} aria-hidden="true" />
								</button>
							</span>
						{/if}
					</li>
				{/each}
			</ol>
		{:else}
			<p class="empty">No cards yet. Tap a card below to add it.</p>
		{/if}
	</div>

	{#if !running && rest.length}
		<div class="part">
			<h2>Cards you can add</h2>
			<ul>
				{#each rest as card (card.id)}
					<li data-card={card.id}>
						<button type="button" class="btn add" data-do="add" onclick={() => add(card.id)}>
							<Plus size={18} aria-hidden="true" />
							{@render words(card)}
						</button>
					</li>
				{/each}
			</ul>
		</div>
	{/if}
	<p class="visually-hidden" role="status">{news}</p>
</div>

<style>
	.cards,
	.part,
	ol,
	ul {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-2);
	}
	.cards {
		gap: var(--space-3);
	}
	ol,
	ul,
	li,
	h2,
	p {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	h2 {
		font-size: var(--text-body);
	}
	p {
		color: var(--ink-muted);
		font-size: var(--text-small);
	}
	ol li {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) auto;
		gap: var(--space-2);
		align-items: center;
		min-height: 44px;
		padding-left: var(--space-2);
		border-radius: var(--radius);
		background: var(--second-tint);
	}
	ol li.active {
		background: var(--second-strong);
		color: var(--on-strong);
	}
	.place {
		font-weight: 700;
		font-variant-numeric: tabular-nums;
	}
	.words {
		padding: var(--space-1) 0;
		font-size: var(--text-small);
		line-height: 1.35;
		text-align: left;
	}
	.words > :global(svg) {
		vertical-align: -2px;
	}
	/* The arrow is part of the sentence, so it stays still */
	.cards .words > :global(svg.lucide-arrow-right) {
		transform: none;
	}
	.moves {
		display: flex;
	}
	.moves .btn {
		min-width: 40px;
		padding: 0;
	}
	.add {
		width: 100%;
		padding: var(--space-1) var(--space-3);
		font-weight: 400;
	}
	.add > :global(svg) {
		flex: none;
	}
	.empty {
		padding: var(--space-3);
		border: 1px dashed var(--edge);
		border-radius: var(--radius);
	}
</style>
