<script lang="ts">
	/** Light or dark, and reduced motion. In the top bar, and in the menu on phones. */
	import { Footprints, Moon, Sun } from '@lucide/svelte';
	import OptionGroup from '#lib/components/ui/OptionGroup.svelte';
	import { recolour } from '#lib/stores/recolour';
	import { settings, type Theme } from '#lib/stores/settings.svelte';

	/** In the menu there is room for every label */
	let { inMenu = false, rail = false }: { inMenu?: boolean; rail?: boolean } = $props();
	const other = $derived<Theme>(settings.theme === 'dark' ? 'light' : 'dark');
</script>

{#if rail}
	<!-- The narrow sidebar has one button for each -->
	<button type="button" class="btn quiet icon-only" title={`Use ${other} mode`} aria-label={`Use ${other} mode`} onclick={(e) => recolour(() => settings.setTheme(other), e.currentTarget)}>
		{#if other === 'dark'}<Moon size={20} aria-hidden="true" />{:else}<Sun size={20} aria-hidden="true" />{/if}
	</button>
	<button type="button" class="btn icon-only motion" class:quiet={!settings.reduceMotion} aria-pressed={settings.reduceMotion} title="Reduce motion" aria-label="Reduce motion" onclick={() => settings.toggleMotion()}>
		<Footprints size={20} aria-hidden="true" />
	</button>
{:else}
<div class="settings" class:in-menu={inMenu}>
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
{/if}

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
