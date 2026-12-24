<script lang="ts">
	/**
	 * An algorithm in textbook-style pseudocode, with line numbers and bold
	 * keywords. Pass the code as a plain string; indentation is kept. Keywords
	 * are found by splitting on words, so no HTML is ever rendered from the text.
	 */
	import CodeWindow from './CodeWindow.svelte';

	interface Props {
		/** The algorithm's name, for example "Breadth-first search" */
		title: string;
		code: string;
		/** Optional one-line note under the code */
		note?: string;
	}

	let { title: name, code, note }: Props = $props();
	const uid = $props.id();

	const KEYWORDS = new Set([
		'function',
		'returns',
		'return',
		'if',
		'then',
		'else',
		'loop',
		'do',
		'for',
		'each',
		'while',
		'in',
		'not',
		'and',
		'or',
		'persistent',
		'inputs',
		'until',
		'repeat',
		'break',
		'true',
		'false',
		'failure',
		'cutoff',
		'null'
	]);

	const lines = $derived(
		code
			.replace(/^\n+|\s+$/g, '')
			.split('\n')
			.map((line) => {
				const spaces = line.match(/^\s*/)?.[0].replace(/\t/g, '  ').length ?? 0;
				const indent = Math.min(8, Math.floor(spaces / 2));
				const text = line.trim();
				const comment = text.indexOf('//');
				const body = comment >= 0 ? text.slice(0, comment) : text;
				const note = comment >= 0 ? text.slice(comment) : '';
				const tokens = body
					.split(/(\b[A-Za-z]+\b)/)
					.filter(Boolean)
					.map((t) => ({ t, k: KEYWORDS.has(t) }));
				return { indent, tokens, note };
			})
	);
</script>

<figure class="pseudo" aria-labelledby={`${uid}-t`} data-toc-skip>
	<CodeWindow text={() => code.replace(/^\n+|\s+$/g, '')}>
		{#snippet title()}
			<figcaption id={`${uid}-t`}><span class="tag">Algorithm</span> {name}</figcaption>
		{/snippet}
		<!-- A wide algorithm scrolls sideways, so the list must be reachable by keyboard -->
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<ol tabindex="0" aria-label={`${name}, ${lines.length} lines`}>
			{#each lines as line, i (i)}
				<li>
					<code class="line l{line.indent}">
						{#each line.tokens as tok, j (j)}{#if tok.k}<b>
									{tok.t}
								</b>{:else}{tok.t}{/if}{/each}{#if line.note}<span class="comment">
								{line.note}
							</span>{/if}
					</code>
				</li>
			{/each}
		</ol>
		{#if note}<p class="note">{note}</p>{/if}
	</CodeWindow>
</figure>

<style>
	figcaption {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-1) var(--space-2);
	}

	.tag {
		background: var(--accent);
		color: var(--ink);
	}

	ol {
		margin: 0;
		padding: var(--space-3) var(--space-4) var(--space-3) 3.2em;
		overflow-x: auto;
		font-family: var(--font-mono);
		font-size: 0.9rem;
		line-height: 1.7;
		counter-reset: none;
	}

	ol:focus-visible {
		outline-color: var(--terminal-ink);
		outline-offset: -3px;
	}

	li {
		padding-right: var(--space-2);
		border-radius: var(--radius);
		transition: background-color var(--dur-hover) var(--ease);
	}

	li:hover {
		background: var(--terminal-hover);
	}

	li::marker {
		color: var(--terminal-muted);
		font-size: 0.8em;
	}

	.line {
		padding: 0;
		display: block;
		white-space: pre;
		font-family: inherit;
		background: none;
		border: 0;
		color: inherit;
	}

	.l1 {
		padding-left: 2ch;
	}
	.l2 {
		padding-left: 4ch;
	}
	.l3 {
		padding-left: 6ch;
	}
	.l4 {
		padding-left: 8ch;
	}
	.l5 {
		padding-left: 10ch;
	}
	.l6 {
		padding-left: 12ch;
	}
	.l7 {
		padding-left: 14ch;
	}
	.l8 {
		padding-left: 16ch;
	}

	b {
		color: var(--code-keyword);
		font-weight: 600;
	}

	.comment {
		color: var(--terminal-muted);
	}

	.note {
		margin: 0;
		padding: var(--space-2) var(--space-4);
		border-top: 1px solid var(--terminal-line);
		font-size: var(--text-small);
		color: var(--terminal-muted);
	}
</style>
