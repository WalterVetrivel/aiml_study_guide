/**
 * Reads and writes one value in this browser's local storage. The browser can refuse
 * (a private window, a full disk), and then the site works without the saved value.
 */
export function readSaved(key: string): unknown {
	try {
		return JSON.parse(localStorage.getItem(key) ?? 'null');
	} catch {
		return null;
	}
}

export function writeSaved(key: string, value: unknown) {
	try {
		if (value === undefined) localStorage.removeItem(key);
		else localStorage.setItem(key, JSON.stringify(value));
	} catch {
		// Nothing is saved
	}
}
