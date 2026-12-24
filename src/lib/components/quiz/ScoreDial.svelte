<script lang="ts">
	/** The score as a ring that fills, with confetti for a good result. Decorative: the score is also in words. */
	import type { Attachment } from 'svelte/attachments';
	import { settings } from '#lib/stores/settings.svelte';

	let { score, total }: { score: number; total: number } = $props();

	const fill: Attachment<SVGCircleElement> = (ring) => {
		ring.style.setProperty('--score', String(score / total));
	};

	const PIECES = 36;
	const confetti: Attachment<HTMLElement> = (box) => {
		if (settings.reduceMotion || score / total < 0.8) return;
		for (let i = 0; i < PIECES; i++) {
			const piece = document.createElement('i');
			const angle = Math.random() * 2 * Math.PI;
			const far = 70 + Math.random() * 120;
			piece.className = `c${(i % 5) + 1}`;
			box.append(piece);
			const x = Math.cos(angle) * far;
			const y = Math.sin(angle) * far - 50;
			piece.animate(
				[
					{ transform: 'scale(0)', opacity: 1 },
					{ opacity: 1, offset: 0.55 },
					{
						transform: `translate(${x}px, ${y + 90}px) rotate(${Math.random() * 720 - 360}deg)`,
						opacity: 0
					}
				],
				{
					duration: 1300,
					delay: 200 + Math.random() * 150,
					easing: 'cubic-bezier(0.15, 0.7, 0.3, 1)',
					fill: 'both'
				}
			);
		}
		const done = setTimeout(() => box.replaceChildren(), 1900);
		return () => clearTimeout(done);
	};
</script>

<div class="dial" aria-hidden="true">
	<svg viewBox="0 0 120 120">
		<circle cx="60" cy="60" r="52" />
		<circle class="value" cx="60" cy="60" r="52" pathLength="1" {@attach fill} />
	</svg>
	<span>{score}/{total}</span>
	<div class="confetti" {@attach confetti}></div>
</div>

<style>
	.dial {
		position: relative;
		display: grid;
		place-items: center;
		width: 116px;
		height: 116px;
		font-size: 1.6rem;
		font-weight: 700;
	}

	svg {
		position: absolute;
		inset: 0;
		transform: rotate(-90deg);
	}

	circle {
		fill: none;
		stroke: var(--line);
		stroke-width: 11;
	}

	.value {
		stroke: var(--second-ink);
		stroke-dasharray: 1 1;
		stroke-dashoffset: calc(1 - var(--score, 0));
		animation: fill-dial 1000ms var(--ease) 200ms backwards;
	}

	@keyframes fill-dial {
		from {
			stroke-dashoffset: 1;
		}
	}

	.confetti {
		position: absolute;
		top: 50%;
		left: 50%;
		pointer-events: none;
	}

	.confetti > :global(i) {
		position: absolute;
		width: 8px;
		height: 12px;
		border-radius: var(--radius);
	}

	.confetti > :global(.c1) {
		background: var(--series-1);
	}

	.confetti > :global(.c2) {
		background: var(--series-2);
	}

	.confetti > :global(.c3) {
		background: var(--series-3);
	}

	.confetti > :global(.c4) {
		background: var(--series-4);
	}

	.confetti > :global(.c5) {
		background: var(--series-5);
	}
</style>
