<script lang="ts">
	/** Links to the same kind of page for each unit, with the current one marked */
	import { units } from '#lib/data/nav';
	import { href } from '#lib/paths';

	interface Props {
		/** The folder of the pages, for example /revision */
		base: string;
		current: number;
		label: string;
	}

	let { base, current, label }: Props = $props();
</script>

<nav aria-label={label}>
	{#each units as unit (unit.id)}
		<a
			class="btn {unit.accent}"
			class:on={unit.number === current}
			href={href(`${base}/${unit.slug}`)}
			aria-current={unit.number === current ? 'page' : undefined}
			title={unit.title}
		>
			Unit {unit.number}
		</a>
	{/each}
</nav>

<style>
	nav {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}

	@media print {
		nav {
			display: none;
		}
	}
</style>
