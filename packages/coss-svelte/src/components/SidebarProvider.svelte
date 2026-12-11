<script lang="ts">
import type { Snippet } from "svelte";
import type { NativeProps } from "../internal/props.js";
import { type SidebarState, setSidebarContext } from "../internal/sidebar-context.svelte.js";
import { hasTooltipProviderContext } from "../internal/tooltip-context.js";
import { cn } from "../utils.js";
import TooltipProvider from "./TooltipProvider.svelte";

type Props = NativeProps & {
	defaultOpen?: boolean;
	open?: boolean;
	onOpenChange?: (open: boolean) => void;
	openMobile?: boolean;
	onOpenMobileChange?: (open: boolean) => void;
	mobileBreakpoint?: number;
	keyboardShortcut?: string | false;
	cookieName?: string | false;
	cookieMaxAge?: number;
	children?: Snippet;
};

let {
	defaultOpen = true,
	open = $bindable(defaultOpen),
	onOpenChange,
	openMobile = $bindable(false),
	onOpenMobileChange,
	mobileBreakpoint = 768,
	keyboardShortcut = "b",
	cookieName = false,
	cookieMaxAge = 60 * 60 * 24 * 7,
	class: className = "",
	children,
	...rest
}: Props = $props();

let isMobile = $state(false);
let sidebarState: SidebarState = $derived(open ? "expanded" : "collapsed");
const hasTooltipProvider = hasTooltipProviderContext();

function setOpen(value: boolean | ((current: boolean) => boolean)) {
	const next = typeof value === "function" ? value(open) : value;
	open = next;
	onOpenChange?.(next);
	if (cookieName && typeof document !== "undefined") {
		// biome-ignore lint/suspicious/noDocumentCookie: synchronous cookie persistence readable on SSR requests
		document.cookie = `${cookieName}=${next}; path=/; max-age=${cookieMaxAge}; SameSite=Lax`;
	}
}

function setOpenMobile(value: boolean | ((current: boolean) => boolean)) {
	const next = typeof value === "function" ? value(openMobile) : value;
	openMobile = next;
	onOpenMobileChange?.(next);
}

function toggleSidebar() {
	if (isMobile) {
		setOpenMobile((current) => !current);
		return;
	}
	setOpen((current) => !current);
}

$effect(() => {
	if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
		isMobile = false;
		return;
	}
	const mediaQuery = window.matchMedia(`(max-width: ${mobileBreakpoint - 1}px)`);
	const syncMobile = () => {
		isMobile = mediaQuery.matches;
	};
	syncMobile();
	mediaQuery.addEventListener("change", syncMobile);
	return () => {
		mediaQuery.removeEventListener("change", syncMobile);
	};
});

$effect(() => {
	if (typeof window === "undefined" || typeof keyboardShortcut !== "string" || !keyboardShortcut) {
		return;
	}
	const targetKey = keyboardShortcut.toLowerCase();
	const onKeyDown = (event: KeyboardEvent) => {
		if (
			event.key.toLowerCase() === targetKey &&
			(event.metaKey || event.ctrlKey) &&
			!event.altKey &&
			!event.shiftKey
		) {
			event.preventDefault();
			toggleSidebar();
		}
	};
	window.addEventListener("keydown", onKeyDown);
	return () => {
		window.removeEventListener("keydown", onKeyDown);
	};
});

setSidebarContext({
	get state() {
		return sidebarState;
	},
	get open() {
		return open;
	},
	setOpen,
	get openMobile() {
		return openMobile;
	},
	setOpenMobile,
	get isMobile() {
		return isMobile;
	},
	toggleSidebar,
	toggle: toggleSidebar,
});
</script>

{#snippet wrapper()}
	<div
		data-slot="sidebar-wrapper"
		data-state={sidebarState}
		data-sidebar-state={sidebarState}
		data-mobile={isMobile ? "true" : undefined}
		class={cn("cn-sidebar-wrapper", className)}
		{...rest}
	>
		{@render children?.()}
	</div>
{/snippet}

{#if hasTooltipProvider}
	{@render wrapper()}
{:else}
	<TooltipProvider delayDuration={0}>
		{@render wrapper()}
	</TooltipProvider>
{/if}
