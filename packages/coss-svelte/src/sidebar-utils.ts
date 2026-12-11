import {
	getSidebarContext,
	type SidebarContext,
	type SidebarSide,
	type SidebarState,
} from "./internal/sidebar-context.svelte.js";

export type { SidebarContext, SidebarSide, SidebarState };

export function useSidebar(): SidebarContext {
	const context = getSidebarContext();
	if (!context) {
		throw new Error("useSidebar must be used within a SidebarProvider.");
	}
	return context;
}
