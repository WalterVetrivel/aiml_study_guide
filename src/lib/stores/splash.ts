/**
 * The splash screen opens when the guide is entered at the home page, and not when a
 * reader comes back to the home page from another page. static/theme-init.js marks the
 * page with data-splash before the first paint, so the home page never shows before it.
 */
export const splash = {
	/** True once the first page has started: nothing opens the splash after that */
	entered: false
};
