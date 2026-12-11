<script lang="ts">
import type { HTMLButtonAttributes } from "svelte/elements";
import { getSidebarContext } from "../internal/sidebar-context.svelte.js";
import { cn } from "../utils.js";

let {
	type = "button",
	class: className = "",
	onclick: userOnClick,
	...rest
}: HTMLButtonAttributes = $props();
const sidebar = getSidebarContext();

function handleClick(event: MouseEvent & { currentTarget: EventTarget & HTMLButtonElement }) {
	userOnClick?.(event);
	if (!event.defaultPrevented) {
		sidebar?.toggleSidebar();
	}
}
</script>

<button
	data-slot="sidebar-rail"
	data-sidebar="rail"
	class={cn("cn-sidebar-rail", className)}
	aria-label="Toggle Sidebar"
	aria-expanded={sidebar ? (sidebar.isMobile ? sidebar.openMobile : sidebar.open) : undefined}
	tabindex="-1"
	title="Toggle Sidebar"
	{type}
	{...rest}
	onclick={handleClick}
></button>
