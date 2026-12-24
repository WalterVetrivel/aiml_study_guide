<script lang="ts">
	/** A short piece of code, with its output */
	import CodeWindow from './CodeWindow.svelte';

	interface Props {
		code: string;
		language?: string;
		output?: string;
	}

	let { code, language = 'python', output }: Props = $props();
</script>

<CodeWindow text={() => code}>
	{#snippet title()}<span class="lang">{language}</span>{/snippet}
	<pre class="code"><code>{code}</code></pre>
	{#if output}
		<p class="out-label">Expected output</p>
		<pre class="code"><code>{output}</code></pre>
	{/if}
</CodeWindow>

<style>
	.lang {
		text-transform: capitalize;
	}

	pre {
		border: 0;
		border-radius: 0;
	}

	.out-label {
		margin: 0;
		padding: var(--space-2) var(--space-4);
		background: var(--terminal-bar);
		font-size: var(--text-small);
		font-weight: 600;
	}
</style>
