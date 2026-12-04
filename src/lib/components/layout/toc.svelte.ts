/** Collects the headings of the current article for the "On this page" navs. */

export type TocGroup = 'learn' | 'revise' | 'practise' | 'explore';

export interface TocItem {
	id: string;
	text: string;
	level: 2 | 3;
	group: TocGroup;
}

class Toc {
	items = $state<TocItem[]>([]);
	active = $state<string | null>(null);
	#observer: IntersectionObserver | null = null;

	scan(root: HTMLElement) {
		const headings = Array.from(root.querySelectorAll<HTMLElement>('h2[id], h3[id]')).filter(
			(h) => !h.closest('[data-toc-skip]')
		);
		let group: TocGroup = 'learn';
		this.items = headings.map((h) => {
			if (h.tagName === 'H2') group = (h.dataset.tocGroup as TocGroup) ?? 'learn';
			return {
				id: h.id,
				text: h.dataset.tocLabel ?? h.textContent?.trim() ?? '',
				level: h.tagName === 'H2' ? 2 : 3,
				group
			};
		});
		this.#observe(headings);
	}

	#observe(headings: HTMLElement[]) {
		this.#observer?.disconnect();
		// Plain set on purpose: it is internal bookkeeping, not page state
		// eslint-disable-next-line svelte/prefer-svelte-reactivity
		const visible = new Set<string>();
		this.#observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) visible.add(entry.target.id);
					else visible.delete(entry.target.id);
				}
				const first = headings.find((h) => visible.has(h.id));
				if (first) this.active = first.id;
			},
			{ rootMargin: '-72px 0px -60% 0px' }
		);
		headings.forEach((h) => this.#observer?.observe(h));
		this.active = headings[0]?.id ?? null;
	}

	clear() {
		this.#observer?.disconnect();
		this.items = [];
		this.active = null;
	}
}

export const toc = new Toc();
