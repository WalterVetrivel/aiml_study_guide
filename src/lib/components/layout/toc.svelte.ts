/** Collects the main headings of the current article for the "On this page" navs. */

/** The headings of a page that is not for study have the group "page", which has no label */
export type TocGroup = 'page' | 'learn' | 'revise' | 'practise';

export interface TocItem {
	id: string;
	text: string;
	group: TocGroup;
}

export class Toc {
	items = $state<TocItem[]>([]);
	active = $state<string | null>(null);
	#headings: HTMLElement[] = [];
	#stop: (() => void) | undefined;

	scan(root: HTMLElement) {
		this.#stop?.();
		this.#headings = Array.from(root.querySelectorAll<HTMLElement>('h2[id]')).filter(
			(h) => !h.closest('[data-toc-skip], dialog')
		);
		this.items = this.#headings.map((h) => ({
			id: h.id,
			text: h.dataset.tocLabel ?? h.textContent?.trim() ?? '',
			group: (h.dataset.tocGroup as TocGroup) ?? 'learn'
		}));
		this.#follow();
	}

	/** Marks the section that the reader is in while the page scrolls */
	#follow() {
		let frame = 0;
		const update = () => {
			frame = 0;
			const { scrollHeight } = document.documentElement;
			// The last sections can be too short to reach the top of the window
			const atEnd = scrollY > 0 && scrollHeight - innerHeight - scrollY < 4;
			const current = atEnd
				? this.#headings.at(-1)
				: this.#headings.findLast((h) => h.getBoundingClientRect().top < innerHeight * 0.32);
			this.active = (current ?? this.#headings[0])?.id ?? null;
		};
		const queue = () => (frame ||= requestAnimationFrame(update));
		addEventListener('scroll', queue, { passive: true });
		addEventListener('resize', queue, { passive: true });
		update();
		this.#stop = () => {
			cancelAnimationFrame(frame);
			removeEventListener('scroll', queue);
			removeEventListener('resize', queue);
		};
	}

	clear() {
		this.#stop?.();
		this.#stop = undefined;
		this.#headings = [];
		this.items = [];
		this.active = null;
	}
}

export const toc = new Toc();
