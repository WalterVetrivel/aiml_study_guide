<script lang="ts">
	/** Colour theme, light or dark, and reduced motion. In the top bar, and in the menu on phones. */
	import { Footprints, Moon, Sun } from '@lucide/svelte';
	import OptionGroup from '#lib/components/ui/OptionGroup.svelte';
	import { recolour } from '#lib/stores/recolour';
	import { settings, type Palette, type Theme } from '#lib/stores/settings.svelte';

	/** In the menu there is room for every label */
	let { inMenu = false }: { inMenu?: boolean } = $props();
</script>

<div class="settings" class:in-menu={inMenu}>
	<OptionGroup
		legend="Colour theme"
		options={[
			{ value: 'sunset', label: 'Sunset', swatch: 'sunset' },
			{ value: 'meadow', label: 'Meadow', swatch: 'meadow' }
		]}
		value={settings.palette}
		onchange={(palette: Palette, from: Element) =>
			recolour(() => settings.setPalette(palette), from)}
	/>
	<OptionGroup
		legend="Light or dark"
		compact={!inMenu}
		options={[
			{ value: 'light', label: 'Light', icon: Sun },
			{ value: 'dark', label: 'Dark', icon: Moon }
		]}
		value={settings.theme}
		onchange={(theme: Theme, from: Element) => recolour(() => settings.setTheme(theme), from)}
	/>
	<button
		type="button"
		class="btn motion"
		class:icon-only={!inMenu}
		aria-pressed={settings.reduceMotion}
		title={inMenu ? undefined : 'Reduce motion'}
		onclick={() => settings.toggleMotion()}
	>
		<Footprints size={18} aria-hidden="true" />
		<span class:visually-hidden={!inMenu}>Reduce motion</span>
	</button>
</div>

<style>
	.settings {
		display: flex;
		align-items: center;
		gap: var(--space-2);
	}

	.in-menu {
		display: grid;
		justify-items: start;
		gap: var(--space-3);
	}

	.motion {
		min-width: 42px;
		min-height: 42px;
	}
</style>
