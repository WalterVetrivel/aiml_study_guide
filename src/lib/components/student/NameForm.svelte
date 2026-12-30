<script lang="ts">
	/** Asks for the name of the reader: on the splash screen, and in the dialog to change it */
	import type { Snippet } from 'svelte';
	import { Check } from '@lucide/svelte';
	import { NAME_LENGTH } from '#lib/stores/student.svelte';

	interface Props {
		label: string;
		note: string;
		value?: string;
		onsave: (name: string) => void;
		/** More buttons, under the box */
		children?: Snippet;
	}

	let { label, note, value = $bindable(''), onsave, children }: Props = $props();
	const uid = $props.id();
</script>

<form
	onsubmit={(e) => {
		e.preventDefault();
		if (value.trim()) onsave(value);
	}}
>
	<label for={`${uid}-name`}>{label}</label>
	<div class="row">
		<input
			id={`${uid}-name`}
			type="text"
			bind:value
			maxlength={NAME_LENGTH}
			autocomplete="given-name"
			autocapitalize="words"
			spellcheck="false"
			enterkeyhint="done"
			aria-describedby={`${uid}-note`}
		/>
		<button type="submit" class="btn" aria-disabled={!value.trim()}>
			<Check size={18} aria-hidden="true" /> Save
		</button>
	</div>
	<p id={`${uid}-note`}>{note}</p>
	{@render children?.()}
</form>

<style>
	form {
		display: grid;
		gap: 6px;
		width: 100%;
		max-width: 480px;
	}

	label {
		font-weight: 700;
	}

	.row {
		display: flex;
		gap: var(--space-2);
	}

	input {
		flex: 1;
		min-width: 0;
		min-height: 44px;
		padding: var(--space-2) var(--space-3);
		border: 1px solid var(--edge);
		border-radius: var(--radius);
		background: var(--surface);
		color: var(--ink);
		font: inherit;
	}

	p {
		color: var(--ink-muted);
		font-size: var(--text-small);
		line-height: 1.4;
	}
</style>
