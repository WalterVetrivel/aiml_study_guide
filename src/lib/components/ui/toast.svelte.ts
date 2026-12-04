/** Short action feedback, shown as a toast instead of text that shifts the layout. */
export interface ToastItem {
	id: number;
	message: string;
}

class Toasts {
	items = $state<ToastItem[]>([]);
	#next = 1;

	show(message: string, ms = 3000) {
		const id = this.#next++;
		this.items = [...this.items, { id, message }];
		setTimeout(() => this.dismiss(id), ms);
	}

	dismiss(id: number) {
		this.items = this.items.filter((t) => t.id !== id);
	}
}

export const toasts = new Toasts();
