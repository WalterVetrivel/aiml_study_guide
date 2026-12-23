<script lang="ts">
	/** One worked example with its solution closed */
	import type { Component } from 'svelte';
	import { showAsProblems } from './context';

	let { Body }: { Body: Component } = $props();
	showAsProblems();
</script>

<Body />
