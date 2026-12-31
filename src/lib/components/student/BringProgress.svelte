<script lang="ts">
	/** Offers to add the progress that came with a link from the old address of the site */
	import { onMount } from 'svelte';
	import { Check } from '@lucide/svelte';
	import Mascot from '#lib/components/mascot/Mascot.svelte';
	import Modal from '#lib/components/ui/Modal.svelte';
	import { toasts } from '#lib/components/ui/toast.svelte';
	import { addMoved, contents, forgetMoved, readMoved } from '#lib/stores/moved';

	/** Called when there is new progress to show */
	let { onadded }: { onadded: () => void } = $props();

	let moved = $state.raw<ReturnType<typeof readMoved>>();
	let open = $state(false);

	onMount(() => {
		moved = readMoved();
		open = !!moved;
	});

	function add() {
		if (moved) addMoved(moved);
		open = false;
		onadded();
		toasts.show('Your progress is here now');
	}
</script>

{#if moved}
	<!-- Closing it in any way means no -->
	<Modal
		bind:open={
			() => open,
			(value) => {
				open = value;
				if (!value) forgetMoved();
			}
		}
		title="Bring your progress here?"
	>
		<div class="box">
			<Mascot mood="happy" />
			<div class="text">
				<p>
					{#if moved.name}This is the progress of <strong>{moved.name}</strong>{:else}This is your
						progress{/if} from the old address of this study guide. Add it only if it is yours.
				</p>
				{#if contents(moved).length}
					<ul>
						{#each contents(moved) as line (line)}<li>{line}</li>{/each}
					</ul>
				{/if}
				<p class="note">What you have done here already stays, and the better score counts.</p>
				<div class="buttons">
					<button type="button" class="btn primary" onclick={add}>
						<Check size={18} aria-hidden="true" /> Add my progress
					</button>
					<button type="button" class="btn quiet" onclick={() => (open = false)}>No, thanks</button>
				</div>
			</div>
		</div>
	</Modal>
{/if}

<style>
	.box {
		--mascot: 84px;
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		gap: var(--space-5);
		align-items: center;
	}

	.text {
		display: grid;
		gap: var(--space-3);
	}

	.text > * {
		margin: 0;
	}

	.note {
		color: var(--ink-muted);
	}

	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}

	@media (max-width: 479px) {
		.box {
			grid-template-columns: minmax(0, 1fr);
			gap: var(--space-3);
		}
	}
</style>
