<script lang="ts">
	/** The map of Australia as a graph, for the map colouring problems */
	import GraphDrawing from '#lib/engines/search/GraphDrawing.svelte';
	import { australia, australiaLayout } from '#lib/engines/csp/csp';

	const map = australia();
	const graph = {
		nodes: australiaLayout,
		edges: map.variables.flatMap((a) =>
			map.neighbours[a].filter((b) => a < b).map((b): [string, string, number] => [a, b, 1])
		)
	};
</script>

<p>Each line joins two regions that share a border. The colours are red, green and blue.</p>
<GraphDrawing map={graph} />
