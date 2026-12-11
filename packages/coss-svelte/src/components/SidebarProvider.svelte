<script lang="ts">
import { onMount, type Snippet } from "svelte";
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
	keyboardShortcut?: boolean | string;
	/** Opt in to persisting the open state in localStorage under this key. */
	storageKey?: string;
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
	keyboardShortcut = true,
	storageKey,
	cookieName = false,
	cookieMaxAge = 60 * 60 * 24 * 7,
	class: className = "",
	children,
	...rest
}: Props = $props();

let isMobile = $state(false);
let persistenceReady = $state(false);
let activeStorageKey: string | undefined;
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

onMount(() => {
	persistenceReady = true;
});

$effect(() => {
	if (!persistenceReady) return;
	const currentOpen = open;
	if (!storageKey) {
		activeStorageKey = undefined;
		return;
	}
	if (activeStorageKey !== storageKey) {
		activeStorageKey = storageKey;
		try {
			const persistedOpen = window.localStorage?.getItem(storageKey);
			if (persistedOpen === "true") {
				open = true;
				return;
			}
			if (persistedOpen === "false") {
				open = false;
				return;
			}
			window.localStorage?.setItem(storageKey, String(currentOpen));
		} catch {
			// Storage may be disabled by the browser or the current document's policy.
		}
		return;
	}
	try {
		window.localStorage?.setItem(storageKey, String(currentOpen));
	} catch {
		// Keep the in-memory state usable when storage is unavailable or full.
	}
});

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
	if (typeof window === "undefined" || !keyboardShortcut) {
		return;
	}
	const targetKey = typeof keyboardShortcut === "string" ? keyboardShortcut.toLowerCase() : "b";
	if (!targetKey) {
		return;
	}
	const handleKeydown = (event: KeyboardEvent) => {
		if (
			event.defaultPrevented ||
			event.repeat ||
			event.isComposing ||
			event.key.toLowerCase() !== targetKey ||
			!(event.ctrlKey || event.metaKey) ||
			event.altKey ||
			event.shiftKey
		) {
			return;
		}

		const isEditing = event.composedPath().some((target) => {
			if (!(target instanceof Element)) return false;

			if (
				target.matches('input, textarea, select, [contenteditable]:not([contenteditable="false"])')
			) {
				return true;
			}

			// Closed shadow roots retarget events to their host and hide that host's
			// shadowRoot. Restrict the focus-within fallback to this retargeted host;
			// ordinary light-DOM descendants inside custom elements remain shortcut-safe.
			return (
				target === event.target &&
				target.localName.includes("-") &&
				target.shadowRoot === null &&
				target.matches(":focus-within")
			);
		});
		if (isEditing) {
			return;
		}

		event.preventDefault();
		toggleSidebar();
	};
	window.addEventListener("keydown", handleKeydown);
	return () => {
		window.removeEventListener("keydown", handleKeydown);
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
