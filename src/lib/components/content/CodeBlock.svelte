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
		<pre class="code"><code>{output}</code></pre>
	{/if}
</div>

<style>
	.codeblock {
		overflow: hidden;
		border: var(--border);
		border-radius: var(--radius);
		box-shadow: var(--shadow-card);
	}

	.bar,
	.out-label {
		background: var(--surface-muted);
		font-weight: 600;
	}

	.bar {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 2px var(--space-1) 2px var(--space-4);
	}

	.bar .btn {
		min-height: 36px;
	}

	.lang::first-letter {
		text-transform: uppercase;
	}

	.lang {
		display: inline-block;
	}

	pre {
		border: 0;
		border-radius: 0;
	}

	.out-label {
		padding: var(--space-2) var(--space-4);
		font-size: var(--text-small);
	}
</style>
