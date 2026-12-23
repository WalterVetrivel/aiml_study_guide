<script lang="ts">
	import UnitPage from '#lib/components/pages/UnitPage.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<UnitPage number={3} sections={data.sections} />
