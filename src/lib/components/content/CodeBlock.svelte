<script lang="ts">
	import { Copy } from '@lucide/svelte';
	import { toasts } from '#lib/components/ui/toast.svelte';

	interface Props {
		code: string;
		language?: string;
		output?: string;
	}

	let { code, language = 'python', output }: Props = $props();

	async function copy() {
		await navigator.clipboard.writeText(code);
		toasts.show('Code copied');
	}
</script>

<div class="codeblock">
	<div class="bar">
		<span class="lang">{language}</span>
		<button type="button" class="btn quiet" onclick={copy}>
			<Copy size={16} aria-hidden="true" /> Copy
		</button>
	</div>
	<pre class="code"><code>{code}</code></pre>
	{#if output}
		<p class="out-label">Expected output</p>
		<pre class="code output"><code>{output}</code></pre>
	{/if}
</div>

<style>
	.codeblock {
		border: var(--border);
		box-shadow: var(--shadow-button);
	}

	.bar {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding-left: var(--space-4);
		border-bottom: var(--border);
		background: var(--surface);
	}

	.bar .btn {
		min-height: 36px;
	}

	.lang {
		font-weight: 800;
		font-variant-caps: all-small-caps;
	}

	pre {
		border: 0;
	}

	.out-label {
		padding: var(--space-1) var(--space-4);
		border-top: var(--border);
		border-bottom: var(--border-small);
		font-weight: 700;
		font-size: var(--text-small);
		background: var(--surface);
	}

	.output {
		background: var(--paper);
	}
</style>
