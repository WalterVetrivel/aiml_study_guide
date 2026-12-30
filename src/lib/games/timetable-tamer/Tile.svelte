<script lang="ts">
	/** What a card of a class says: its name, batch and teacher, and its own rules */
	import type { Lecture } from './rules';

	interface Props {
		lecture: Lecture;
		/** Its own rules are on the card too */
		rules?: boolean;
		/** How many places it has left */
		left?: number;
	}

	let { lecture, rules = false, left }: Props = $props();
</script>

<span class="top">
	<strong>{lecture.id}</strong>
	<span class={['batch', lecture.batch]}>
		<span class="visually-hidden">, batch </span>{lecture.batch}
	</span>
	{#if left !== undefined}
		<span class={['left', { none: !left }]}>
			<span class="visually-hidden">, </span>{left}
			<span class="visually-hidden">places</span> <span class="word">left</span>
		</span>
	{/if}
</span>
<span class="who">
	<span class="visually-hidden">, </span>{lecture.teacher}{rules && lecture.lab ? ', lab' : ''}
</span>
{#if rules && lecture.notAt}
	<span class="who"><span class="visually-hidden">, </span>not at {lecture.notAt}</span>
{/if}

<style>
	.top {
		display: flex;
		gap: var(--space-1);
		align-items: center;
	}
	.batch {
		min-width: 18px;
		border-radius: var(--radius);
		background: var(--first-strong);
		color: var(--on-strong);
		font-weight: 700;
		text-align: center;
	}
	.batch.B {
		background: var(--second-strong);
	}
	.batch.C {
		background: var(--art-leaf-dark);
	}
	.left {
		margin-left: auto;
		font-weight: 700;
		white-space: nowrap;
	}
	/* On a phone, there is room only for the number */
	@media (max-width: 899px) {
		.word {
			position: absolute;
			clip-path: inset(50%);
		}
	}
	.none {
		color: var(--incorrect);
	}
	.who {
		display: block;
		white-space: nowrap;
	}
</style>
