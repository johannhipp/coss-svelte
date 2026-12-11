import { getContext, setContext } from "svelte";

const sidebarContextKey = Symbol("coss-svelte-sidebar");
const sidebarSideContextKey = Symbol("coss-svelte-sidebar-side");

export type SidebarState = "expanded" | "collapsed";
export type SidebarSide = "left" | "right";

export type SidebarContext = {
	readonly state: SidebarState;
	readonly open: boolean;
	setOpen: (value: boolean | ((open: boolean) => boolean)) => void;
	readonly openMobile: boolean;
	setOpenMobile: (value: boolean | ((open: boolean) => boolean)) => void;
	readonly isMobile: boolean;
	toggleSidebar: () => void;
	toggle: () => void;
};

export function setSidebarContext(context: SidebarContext): void {
	setContext(sidebarContextKey, context);
}

export function getSidebarContext(): SidebarContext | undefined {
	return getContext<SidebarContext | undefined>(sidebarContextKey);
}

export function setSidebarSideContext(getSide: () => SidebarSide): void {
	setContext(sidebarSideContextKey, getSide);
}

export function getSidebarSideContext(): (() => SidebarSide) | undefined {
	return getContext<(() => SidebarSide) | undefined>(sidebarSideContextKey);
}
