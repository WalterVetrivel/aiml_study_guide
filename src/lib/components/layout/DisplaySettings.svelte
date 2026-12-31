<script lang="ts">
	/** Day or night, and animations. In the Display part of the side menu. */
	import { Moon, Sparkles, Sun } from '@lucide/svelte';
	import OptionGroup from '#lib/components/ui/OptionGroup.svelte';
	import { recolour } from '#lib/stores/recolour';
	import { settings, type Theme } from '#lib/stores/settings.svelte';

	let { rail = false }: { rail?: boolean } = $props();
	const other = $derived<Theme>(settings.theme === 'dark' ? 'light' : 'dark');
	const otherLabel = $derived(`Use ${other === 'dark' ? 'night' : 'day'} mode`);
	const animated = $derived(!settings.reduceMotion);
	const animationLabel = $derived(`Turn animations ${animated ? 'off' : 'on'}`);
</script>

{#if rail}
	<!-- The narrow sidebar has one button for each -->
	<button
		type="button"
		class="btn quiet icon-only"
		title={otherLabel}
		aria-label={otherLabel}
		onclick={(e) => recolour(() => settings.setTheme(other), e.currentTarget)}
	>
		{#if other === 'dark'}<Moon size={20} aria-hidden="true" />{:else}<Sun
				size={20}
				aria-hidden="true"
			/>{/if}
	</button>
	<button
		type="button"
		class="btn quiet icon-only"
		class:off={!animated}
		title={animationLabel}
		aria-label={animationLabel}
		onclick={() => settings.toggleMotion()}
	>
		<Sparkles size={20} aria-hidden="true" />
	</button>
{:else}
	<OptionGroup
		legend="Day or night"
		options={[
			{ value: 'light', label: 'Day', icon: Sun },
			{ value: 'dark', label: 'Night', icon: Moon }
		]}
		value={settings.theme}
		onchange={(theme: Theme, from: Element) => recolour(() => settings.setTheme(theme), from)}
		even
	/>
	<div class="row">
		<span aria-hidden="true">Animations</span>
		<OptionGroup
			legend="Animations"
			options={[
				{ value: 'full', label: 'On' },
				{ value: 'reduce', label: 'Off' }
			]}
			value={settings.motion}
			onchange={(motion: 'full' | 'reduce') => settings.setMotion(motion)}
		/>
	</div>
{/if}

<style>
	.row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-3);
		width: 100%;
		padding-left: 10px;
		font-size: var(--text-small);
		font-weight: 500;
	}

	.off {
		position: relative;
		color: var(--ink-muted);
	}

	/* A line through the icon */
	.off::after {
		content: '';
		position: absolute;
		width: 26px;
		border-top: 2px solid;
		rotate: -45deg;
	}
</style>
