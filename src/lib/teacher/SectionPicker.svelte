<script lang="ts">
	/** One batch and department, and one or more sections */
	import { ChevronDown } from '@lucide/svelte';
	import { batchName, depts, sectionsOf, type Dept } from '#lib/account/college';
	import { allBatches } from './students';

	interface Props {
		batch: number;
		onbatch: (batch: number) => void;
		dept: Dept;
		sections: string[];
		onchange: (dept: Dept, sections: string[]) => void;
	}
	let { batch, onbatch, dept, sections, onchange }: Props = $props();
	const uid = $props.id();
	const all = $derived(sectionsOf[dept]);
	const every = $derived(sections.length === all.length && all.length > 1);

	const chosen = $derived(every ? 'All' : sections.join(', '));

	let open = $state(false);
	let root: HTMLElement | undefined = $state();
	let button: HTMLButtonElement | undefined = $state();

	/** One section always stays, so the page is never empty */
	const toggle = (s: string) =>
		onchange(
			dept,
			sections.includes(s)
				? sections.filter((x) => x !== s)
				: all.filter((x) => x === s || sections.includes(x))
		);
</script>

<svelte:window
	onpointerdown={(e: PointerEvent) => {
		if (open && !root?.contains(e.target as Node)) open = false;
	}}
	onkeydown={(e: KeyboardEvent) => {
		if (open && e.key === 'Escape') {
			open = false;
			button?.focus();
		}
	}}
/>

<label>
	Batch
	<select value={String(batch)} onchange={(e) => onbatch(Number(e.currentTarget.value))}>
		{#each allBatches as b (b)}<option value={String(b)}>{batchName(b)}</option>{/each}
	</select>
</label>
<label>
	Department
	<select
		value={dept}
		onchange={(e) => {
			const d = e.currentTarget.value as Dept;
			onchange(d, sectionsOf[d]);
		}}
	>
		{#each depts as d (d)}<option>{d}</option>{/each}
	</select>
</label>
<div
	class="field"
	bind:this={root}
	onfocusout={(e) => {
		if (e.relatedTarget && !root?.contains(e.relatedTarget as Node)) open = false;
	}}
>
	<span aria-hidden="true">Section</span>
	<button
		type="button"
		class="box"
		bind:this={button}
		aria-label={`Section ${chosen}`}
		aria-expanded={open}
		aria-controls={`${uid}-list`}
		onclick={() => (open = !open)}
	>
		{chosen}
		<ChevronDown size={16} aria-hidden="true" />
	</button>
	{#if open}
		<div class="list" id={`${uid}-list`} role="group" aria-label={`Sections of ${dept}`}>
			{#if all.length > 1}
				<label>
					<input
						type="checkbox"
						checked={every}
						disabled={every}
						onchange={() => onchange(dept, all)}
					/> All sections
				</label>
			{/if}
			{#each all as s (s)}
				{@const on = sections.includes(s)}
				<label>
					<input
						type="checkbox"
						checked={on}
						disabled={on && sections.length === 1}
						onchange={() => toggle(s)}
					/>
					{dept}
					{s}
				</label>
			{/each}
		</div>
	{/if}
</div>

<style>
	.field {
		position: relative;
		display: grid;
		gap: 6px;
		font-weight: 600;
	}
	.box {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-2);
		min-width: 104px;
		min-height: 44px;
		padding: 0 var(--space-3);
		border: 1px solid var(--edge);
		border-radius: var(--radius);
		background: var(--surface);
		color: var(--ink);
		font: inherit;
		font-weight: 400;
		cursor: pointer;
	}
	.list {
		position: absolute;
		top: calc(100% + 4px);
		left: 0;
		z-index: 5;
		display: grid;
		min-width: 180px;
		padding: var(--space-2);
		border: var(--border);
		border-radius: var(--radius);
		background: var(--surface);
		box-shadow: var(--shadow-overlay);
	}
	.list label {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		min-height: 44px;
		padding: 0 var(--space-2);
		border-radius: var(--radius);
		font-weight: 500;
		cursor: pointer;
	}
	.list label:hover {
		background: var(--second-tint);
	}
	input {
		flex: none;
		width: 20px;
		height: 20px;
		margin: 0;
		accent-color: var(--second-strong);
	}
</style>
