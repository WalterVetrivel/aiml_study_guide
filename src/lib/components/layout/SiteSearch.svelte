<script lang="ts">
	/**
	 * Site search: a button in the top bar that opens a search dialog. Ctrl+K
	 * (Cmd+K on a Mac) or "/" opens it from anywhere. It searches topics, the
	 * sections inside them, glossary terms and the other pages. The index is a
	 * small JSON file built with the site and fetched the first time it opens.
	 */
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { BookA, CornerDownLeft, FileText, Hash, Search, X, BookOpen } from '@lucide/svelte';
	import { href } from '#lib/paths';
	import { rank } from '#lib/search/rank';
	import type { SearchEntry, SearchKind } from '#lib/search/types';

	let dialog: HTMLDialogElement | undefined = $state();
	let input: HTMLInputElement | undefined = $state();
	let open = $state(false);
	let query = $state('');
	let index = $state<SearchEntry[] | null>(null);
	const results = $derived(index ? rank(index, query, 20) : []);
	// Highlight the first result whenever the results change; arrow keys move it
	let active = $derived.by(() => {
		void results;
		return 0;
	});
	let failed = $state(false);
	let mac = $state(false);
	const uid = $props.id();

	const icons: Record<SearchKind, typeof Search> = {
		topic: BookOpen,
		section: Hash,
		term: BookA,
		page: FileText
	};
	const kindLabel: Record<SearchKind, string> = {
		topic: 'Topic',
		section: 'Section',
		term: 'Glossary',
		page: 'Page'
	};

	async function load() {
		if (index || failed) return;
		try {
			const res = await fetch(href('/search.json'));
			index = (await res.json()) as SearchEntry[];
		} catch {
			failed = true;
		}
	}

	function show() {
		open = true;
		dialog?.showModal();
		void load();
		requestAnimationFrame(() => input?.select());
	}

	function hide() {
		dialog?.close();
	}

	function choose(entry: SearchEntry | undefined) {
		if (!entry) return;
		hide();
		void goto(href(entry.path));
	}

	function onWindowKey(e: KeyboardEvent) {
		const target = e.target as HTMLElement | null;
		const typing =
			!!target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
		if ((e.key === 'k' || e.key === 'K') && (e.ctrlKey || e.metaKey)) {
			e.preventDefault();
			if (open) hide();
			else show();
		} else if (e.key === '/' && !typing && !open) {
			e.preventDefault();
			show();
		}
	}

	function onInputKey(e: KeyboardEvent) {
		if (e.key === 'ArrowDown') {
			e.preventDefault();
			active = Math.min(active + 1, results.length - 1);
			scrollActive();
		} else if (e.key === 'ArrowUp') {
			e.preventDefault();
			active = Math.max(active - 1, 0);
			scrollActive();
		} else if (e.key === 'Enter') {
			e.preventDefault();
			choose(results[active]);
		}
	}

	function scrollActive() {
		requestAnimationFrame(() =>
			document.getElementById(`${uid}-r${active}`)?.scrollIntoView({ block: 'nearest' })
		);
	}

	onMount(() => {
		mac = /Mac|iPhone|iPad/.test(navigator.userAgent);
	});

	const suggestions = ['A* search', 'BFS', 'Alpha-beta', 'Arc consistency', 'PEAS', 'Heuristic'];
</script>

<svelte:window onkeydown={onWindowKey} />

<button type="button" class="trigger" onclick={show} aria-haspopup="dialog">
	<Search size={18} aria-hidden="true" />
	<span class="word">Search</span>
	<kbd aria-hidden="true">{mac ? '⌘' : 'Ctrl'} K</kbd>
	<span class="visually-hidden">(shortcut {mac ? 'Command' : 'Control'} K)</span>
</button>

<dialog
	bind:this={dialog}
	class="search"
	aria-label="Search the guide"
	onclose={() => (open = false)}
	onclick={(e) => {
		if (e.target === dialog) hide();
	}}
>
	<div class="bar">
		<Search size={20} aria-hidden="true" />
		<input
			bind:this={input}
			bind:value={query}
			type="search"
			placeholder="Search topics, sections and terms"
			autocomplete="off"
			spellcheck="false"
			role="combobox"
			aria-expanded={results.length > 0}
			aria-controls={`${uid}-list`}
			aria-activedescendant={results.length ? `${uid}-r${active}` : undefined}
			aria-label="Search"
			onkeydown={onInputKey}
		/>
		<button type="button" class="btn quiet icon-only" aria-label="Close search" onclick={hide}>
			<X size={20} aria-hidden="true" />
		</button>
	</div>

	<div class="body">
		{#if failed}
			<p class="hint">Search could not load. Check your connection and try again.</p>
		{:else if !query.trim()}
			<p class="hint">Type a topic, an algorithm or a term. Try one of these:</p>
			<div class="chips">
				{#each suggestions as s (s)}
					<button type="button" class="chip" onclick={() => (query = s)}>{s}</button>
				{/each}
			</div>
		{:else if !index}
			<p class="hint">Loading…</p>
		{:else if !results.length}
			<p class="hint">No matches for “{query}”. Try fewer or shorter words.</p>
		{/if}

		<ul id={`${uid}-list`} role="listbox" aria-label="Results" hidden={!results.length}>
			{#each results as r, i (r.path + r.title)}
				{@const Icon = icons[r.kind]}
				<li
					id={`${uid}-r${i}`}
					role="option"
					aria-selected={i === active}
					class:active={i === active}
				>
					<a
						href={href(r.path)}
						tabindex="-1"
						onclick={(e) => {
							e.preventDefault();
							choose(r);
						}}
						onmousemove={() => (active = i)}
					>
						<span class="icon {r.kind}"><Icon size={18} aria-hidden="true" /></span>
						<span class="text">
							<span class="title">{r.title}</span>
							<span class="context">{kindLabel[r.kind]} · {r.context}</span>
						</span>
						{#if i === active}<CornerDownLeft size={16} aria-hidden="true" />{/if}
					</a>
				</li>
			{/each}
		</ul>
	</div>

	<p class="foot" aria-hidden="true">
		<span><kbd>↑</kbd><kbd>↓</kbd> move</span>
		<span><kbd>Enter</kbd> open</span>
		<span><kbd>Esc</kbd> close</span>
	</p>
</dialog>

<style>
	.trigger {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		min-height: 40px;
		padding: var(--space-1) var(--space-2) var(--space-1) var(--space-3);
		border: var(--border-control);
		border-radius: var(--radius);
		background: var(--button);
		box-shadow: var(--shadow-soft);
		color: var(--ink);
		font: inherit;
		font-weight: 500;
		cursor: pointer;
		transition:
			background-color var(--dur-hover) var(--ease),
			box-shadow var(--dur-hover) var(--ease),
			transform var(--dur-hover) var(--ease);
	}

	.trigger:hover {
		transform: translateY(calc(-1px * var(--move)));
		background: var(--button-hover);
		box-shadow: var(--shadow-lift);
	}

	.trigger:hover :global(.lucide-search) {
		transform: rotate(calc(-12deg * var(--move))) scale(calc(1 + 0.2 * var(--move)));
	}

	.trigger:active {
		transform: none;
		background: var(--button-hover);
		box-shadow: none;
	}

	kbd {
		white-space: nowrap;
		padding: 0 var(--space-1);
		border: var(--border-small);
		border-radius: 3px;
		background: var(--surface-muted);
		color: var(--ink-muted);
		font-family: var(--font-mono);
		font-size: 0.8rem;
		line-height: 1.5;
	}

	.search {
		width: min(640px, calc(100vw - 24px));
		max-height: min(560px, calc(100dvh - 48px));
		margin: 10vh auto auto;
		padding: 0;
		border: var(--border);
		border-radius: var(--radius);
		background: var(--surface);
		color: var(--ink);
		box-shadow: var(--shadow-overlay);
	}

	.search[open] {
		display: flex;
		flex-direction: column;
	}

	.bar {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		padding: var(--space-2) var(--space-2) var(--space-2) var(--space-4);
		border-bottom: var(--border);
		background: var(--surface-muted);
	}

	.bar input {
		flex: 1;
		min-width: 0;
		min-height: 44px;
		padding: 0 var(--space-3);
		border: var(--border-control);
		border-radius: var(--radius);
		background: var(--surface);
		color: var(--ink);
		font: inherit;
		font-size: var(--text-sub);
	}

	.bar input::-webkit-search-cancel-button {
		display: none;
	}

	.body {
		flex: 1;
		overflow-y: auto;
		padding: var(--space-3);
	}

	.hint {
		margin: var(--space-2) var(--space-1);
		color: var(--ink-muted);
	}

	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
		margin: var(--space-2) var(--space-1);
	}

	.chip {
		padding: var(--space-1) var(--space-3);
		border: var(--border-control);
		border-radius: var(--radius);
		background: var(--button);
		color: var(--ink);
		font: inherit;
		font-size: var(--text-small);
		font-weight: 500;
		cursor: pointer;
		transition:
			background-color var(--dur-hover) var(--ease),
			transform var(--dur-hover) var(--ease);
	}

	.chip:hover {
		transform: translateY(calc(-2px * var(--move)));
		background: var(--button-hover);
	}

	ul {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: var(--space-1);
	}

	li a {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		padding: var(--space-2) var(--space-3);
		border: 1px solid transparent;
		border-radius: var(--radius);
		color: var(--ink);
		text-decoration: none;
		transition:
			background-color var(--dur-hover) var(--ease),
			transform var(--dur-hover) var(--ease);
	}

	li.active a {
		transform: translateX(calc(3px * var(--move)));
		border-color: var(--second-ink);
		background: var(--second-tint);
	}

	.icon {
		display: grid;
		place-items: center;
		width: 32px;
		height: 32px;
		flex: none;
		border-radius: var(--radius);
		background: var(--first-tint);
		color: var(--first-ink);
	}

	.icon.section,
	.icon.page {
		background: var(--second-tint);
		color: var(--second-ink);
	}

	.text {
		flex: 1;
		min-width: 0;
		display: grid;
	}

	.title {
		font-weight: 600;
	}

	.context {
		font-size: var(--text-small);
		color: var(--ink-muted);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.foot {
		display: flex;
		gap: var(--space-4);
		margin: 0;
		padding: var(--space-2) var(--space-4);
		border-top: var(--border);
		font-size: var(--text-small);
		color: var(--ink-muted);
	}

	.foot kbd {
		margin-right: 2px;
	}

	@media (max-width: 1199px) {
		.trigger kbd {
			display: none;
		}
	}

	@media (max-width: 599px) {
		.trigger {
			padding: var(--space-1) var(--space-2);
		}
		.trigger .word {
			display: none;
		}
		.foot {
			display: none;
		}
		.search {
			margin-top: var(--space-4);
		}
	}
</style>
