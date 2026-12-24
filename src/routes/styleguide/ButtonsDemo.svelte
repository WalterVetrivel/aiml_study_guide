<script lang="ts">
	import { Check, Download, RotateCcw } from '@lucide/svelte';
	import OptionGroup from '#lib/components/ui/OptionGroup.svelte';

	let size = $state('Medium');
</script>

<div class="demo">
	<button type="button" class="btn primary"><Check size={18} aria-hidden="true" /> Main</button>
	<button type="button" class="btn"><Download size={18} aria-hidden="true" /> Ordinary</button>
	<button type="button" class="btn" disabled>
		<RotateCcw size={18} aria-hidden="true" /> Not available
	</button>
	<OptionGroup
		legend="Size"
		options={['Small', 'Medium', 'Large'].map((label) => ({ value: label, label }))}
		value={size}
		onchange={(value: string) => (size = value)}
	/>
</div>

<style>
	.demo {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-3);
	}
</style>
