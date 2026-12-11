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
	class: className = "",
	children,
	...rest
}: NativeProps & {
	defaultOpen?: boolean;
	open?: boolean;
	keyboardShortcut?: boolean;
	children?: Snippet;
} = $props();

let state = $derived(open ? "expanded" : "collapsed");

function toggle() {
	open = !open;
}

onMount(() => {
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

		const target = event.target;
		if (
			target instanceof HTMLElement &&
			target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])')
		) {
			return;
		}

		event.preventDefault();
		toggle();
	}

	window.addEventListener("keydown", handleKeydown);
	return () => window.removeEventListener("keydown", handleKeydown);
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
	data-state={state}
	data-sidebar-state={state}
	class={cn("cn-sidebar-wrapper", className)}
	{...rest}
>
	{@render children?.()}
</div>
