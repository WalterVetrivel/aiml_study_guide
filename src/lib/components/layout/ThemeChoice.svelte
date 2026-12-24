<script lang="ts">
	/** The colour theme, in the sidebar and the phone menu. The narrow sidebar has one button. */
	import OptionGroup from '#lib/components/ui/OptionGroup.svelte';
	import Swatch from '#lib/components/ui/Swatch.svelte';
	import { recolour } from '#lib/stores/recolour';
	import { settings, type Palette } from '#lib/stores/settings.svelte';

	let { rail = false }: { rail?: boolean } = $props();

	const themes: { value: Palette; label: string; swatch: Palette }[] = [
		{ value: 'sunset', label: 'Sunset', swatch: 'sunset' },
		{ value: 'meadow', label: 'Meadow', swatch: 'meadow' }
	];
	const other = $derived(themes.find((theme) => theme.value !== settings.palette)!);
	const choose = (palette: Palette, from: Element) =>
		recolour(() => settings.setPalette(palette), from);
</script>

{#if rail}
	<button
		type="button"
		class="btn quiet icon-only"
		title={`Use the ${other.label} theme`}
		aria-label={`Use the ${other.label} theme`}
		onclick={(e) => choose(other.value, e.currentTarget)}
	>
		<Swatch theme={settings.palette} />
	</button>
{:else}
	<OptionGroup legend="Colour theme" options={themes} value={settings.palette} onchange={choose} />
{/if}
