<script lang="ts">
	import type { Component } from 'svelte';
	import RevisionSheet from '#lib/components/revision/RevisionSheet.svelte';

	const points = import.meta.glob<Component>('/src/lib/revision/unit-1/*.svx', {
		import: 'default',
		eager: true
	});
</script>

<RevisionSheet number={1} {points} />
