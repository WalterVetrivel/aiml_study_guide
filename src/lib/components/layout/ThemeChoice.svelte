<script lang="ts">
	/** The colour theme, in the sidebar and the phone menu. The narrow sidebar has one button, for the next theme. */
	import OptionGroup from '#lib/components/ui/OptionGroup.svelte';
	import Swatch from '#lib/components/ui/Swatch.svelte';
	import { recolour } from '#lib/stores/recolour';
	import { settings, type Palette } from '#lib/stores/settings.svelte';

	let { rail = false }: { rail?: boolean } = $props();

	const themes: { value: Palette; label: string; swatch: Palette }[] = $derived([
		{ value: 'sunset', label: 'Sunset', swatch: 'sunset' },
		{ value: 'meadow', label: 'Meadow', swatch: 'meadow' },
		{ value: 'sky', label: settings.theme === 'dark' ? 'Night' : 'Day', swatch: 'sky' }
	]);
	const next = $derived(
		themes[(themes.findIndex((theme) => theme.value === settings.palette) + 1) % themes.length]
	);
	const choose = (palette: Palette, from: Element) =>
		recolour(() => settings.setPalette(palette), from);
</script>

{#if rail}
	<button
		type="button"
		class="btn quiet icon-only"
		title={`Use the ${next.label} theme`}
		aria-label={`Use the ${next.label} theme`}
		onclick={(e) => choose(next.value, e.currentTarget)}
	>
		<Swatch theme={settings.palette} />
	</button>
{:else}
	<OptionGroup
		legend="Colour theme"
		options={themes}
		value={settings.palette}
		onchange={choose}
		stacked
	/>
{/if}
