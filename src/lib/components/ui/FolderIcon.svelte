<script lang="ts">
	/**
	 * A folder in the section's colour, for units. Decorative: put the unit's name
	 * next to it. Inside a link or button, it opens on hover.
	 */
	interface Props {
		/** Width in pixels */
		size?: number;
		open?: boolean;
		/** Short text on the front, such as a unit number */
		mark?: string | number;
	}

	let { size = 24, open = false, mark }: Props = $props();
</script>

<svg
	class="folder"
	class:open
	width={size}
	height={Math.round(size * 0.82)}
	viewBox="0 0 88 72"
	aria-hidden="true"
	focusable="false"
>
	<path class="back" d="M4 12a6 6 0 0 1 6-6h22l9 10h37a6 6 0 0 1 6 6v40H4z" />
	<path class="sheet" d="M12 20h64v30H12z" />
	<path class="front" d="M4 30a5 5 0 0 1 5-5h70a5 5 0 0 1 5 5v33a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" />
	{#if mark !== undefined}<text x="44" y="58" text-anchor="middle">{mark}</text>{/if}
</svg>

<style>
	.folder {
		flex: none;
		overflow: visible;
	}

	.back {
		fill: var(--folder-back);
	}

	.sheet {
		fill: var(--folder-sheet);
	}

	.front {
		fill: var(--folder-front);
	}

	path {
		transform-box: fill-box;
		transform-origin: bottom;
		transition: transform var(--dur-play) var(--spring);
	}

	.open .front {
		transform: skewX(-9deg) scaleY(0.84);
	}

	.open .sheet {
		transform: translateY(-9px);
	}

	:global(:is(a, button):hover) > .folder:not(.open) .front {
		transform: skewX(calc(-9deg * var(--move))) scaleY(calc(1 - 0.16 * var(--move)));
	}

	:global(:is(a, button):hover) > .folder:not(.open) .sheet {
		transform: translateY(calc(-9px * var(--move)));
	}

	text {
		fill: var(--folder-ink);
		font-size: 34px;
		font-weight: 700;
	}
</style>
