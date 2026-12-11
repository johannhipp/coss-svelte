<script lang="ts">
import type { Snippet } from "svelte";
import { onMount } from "svelte";
import type { NativeProps } from "../internal/props.js";
import { setSidebarContext } from "../internal/sidebar-context.svelte.js";
import { cn } from "../utils.js";

let {
	defaultOpen = true,
	open = $bindable(defaultOpen),
	keyboardShortcut = true,
	storageKey,
	class: className = "",
	children,
	...rest
}: NativeProps & {
	defaultOpen?: boolean;
	open?: boolean;
	keyboardShortcut?: boolean;
	/** Opt in to persisting the open state in localStorage under this key. */
	storageKey?: string;
	children?: Snippet;
} = $props();

let sidebarState = $derived(open ? "expanded" : "collapsed");
let persistenceReady = $state(false);
let activeStorageKey: string | undefined;

function toggle() {
	open = !open;
}

onMount(() => {
	persistenceReady = true;

	if (!keyboardShortcut) return;

	function handleKeydown(event: KeyboardEvent) {
		if (
			event.defaultPrevented ||
			event.repeat ||
			event.isComposing ||
			event.key.toLowerCase() !== "b" ||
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
		toggle();
	}

	window.addEventListener("keydown", handleKeydown);
	return () => window.removeEventListener("keydown", handleKeydown);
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

setSidebarContext({
	get open() {
		return open;
	},
	toggle,
});
</script>

<div
	data-slot="sidebar-wrapper"
	data-state={sidebarState}
	data-sidebar-state={sidebarState}
	class={cn("cn-sidebar-wrapper", className)}
	{...rest}
>
	{@render children?.()}
</div>
