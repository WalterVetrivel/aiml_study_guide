/** Shared layout state: sidebar, drawer and the "On this page" sheet on phones. */
class Ui {
	sidebarCollapsed = $state(false);
	drawerOpen = $state(false);
	tocOpen = $state(false);
	/** Set by topic pages that have an "On this page" nav */
	hasToc = $state(false);
}

export const ui = new Ui();
