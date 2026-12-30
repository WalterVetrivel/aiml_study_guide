<script lang="ts">
	/** Where the reader changes or removes the name. The side menu and the progress page open it. */
	import { Trash2 } from '@lucide/svelte';
	import Mascot from '#lib/components/mascot/Mascot.svelte';
	import Modal from '#lib/components/ui/Modal.svelte';
	import { student } from '#lib/stores/student.svelte';
	import NameForm from './NameForm.svelte';

	let value = $state('');
	let box: HTMLElement | undefined = $state();

	$effect(() => {
		if (!student.editing || !box) return;
		value = student.name;
		const input = box.querySelector('input')!;
		input.focus();
		// Typing replaces the old name
		requestAnimationFrame(() => input.select());
	});

	function save(name: string) {
		student.rename(name);
		student.editing = false;
	}
</script>

<Modal bind:open={student.editing} title="Your name">
	<div class="box" bind:this={box}>
		<Mascot mood="happy" />
		<NameForm
			label={student.name ? 'What should Rob call you?' : 'Hi, I’m Rob. What is your name?'}
			note="Your name is saved in this browser only. It is not sent anywhere."
			bind:value
			onsave={save}
		>
			{#if student.name}
				<div>
					<button type="button" class="btn quiet remove" onclick={() => save('')}>
						<Trash2 size={16} aria-hidden="true" /> Remove my name
					</button>
				</div>
			{/if}
		</NameForm>
	</div>
</Modal>

<style>
	.box {
		--mascot: 84px;
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		gap: var(--space-5);
		align-items: center;
	}

	.remove {
		margin-left: calc(-1 * var(--space-4));
	}

	@media (max-width: 479px) {
		.box {
			grid-template-columns: minmax(0, 1fr);
			gap: var(--space-3);
		}
	}
</style>
