<script lang="ts">
	import type { Component } from 'svelte';
	import RevisionSheet from '#lib/components/revision/RevisionSheet.svelte';

	const points = import.meta.glob<Component>('/src/lib/revision/unit-5/*.svx', {
		import: 'default',
		eager: true
	});
</script>

<RevisionSheet number={5} {points} />
