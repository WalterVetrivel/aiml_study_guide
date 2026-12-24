/** Shared layout state: sidebar, drawer and the "On this page" sheet on phones. */
class Ui {
	sidebarCollapsed = $state(false);
	/** True after the first use of the button, so that the sidebar does not move when a page opens */
	sidebarMoved = $state(false);
	drawerOpen = $state(false);
	tocOpen = $state(false);
	/** Set by topic pages that have an "On this page" nav */
	hasToc = $state(false);
	/** Set by a page with questions that can all be opened or closed at once */
	showAll = $state.raw<{ open: boolean; toggle: () => void }>();

	toggleSidebar() {
		this.sidebarMoved = true;
		this.sidebarCollapsed = !this.sidebarCollapsed;
	}
}

export const ui = new Ui();
