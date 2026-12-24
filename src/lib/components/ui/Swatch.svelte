<script lang="ts">
	/** A dot with the two main colours of a theme. It turns when its button or label is hovered. */
	let { theme }: { theme: 'sunset' | 'meadow' } = $props();
</script>

<span class="swatch {theme}" aria-hidden="true"></span>

<style>
	.swatch {
		flex: none;
		width: 18px;
		height: 18px;
		border: 2px solid var(--on-strong);
		border-radius: 50%;
		box-shadow: 0 0 0 1px var(--edge);
		transition: transform var(--dur-play) var(--spring);
	}

	.sunset {
		background: linear-gradient(90deg, var(--swatch-sunset-1) 50%, var(--swatch-sunset-2) 50%);
	}

	.meadow {
		background: linear-gradient(90deg, var(--swatch-meadow-1) 50%, var(--swatch-meadow-2) 50%);
	}

	:global(:is(label, button):hover) > .swatch {
		transform: rotate(calc(180deg * var(--move))) scale(calc(1 + 0.12 * var(--move)));
	}
</style>
