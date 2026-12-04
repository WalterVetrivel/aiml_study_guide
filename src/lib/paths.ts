import { resolve } from '$app/paths';

/** Prefixes a root-relative path with the site's base path. */
export function href(path: string): string {
	return resolve(path as '/');
}
