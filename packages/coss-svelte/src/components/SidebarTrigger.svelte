<script lang="ts">
import type { HTMLButtonAttributes } from "svelte/elements";
import { getSidebarContext } from "../internal/sidebar-context.svelte.js";
import { cn } from "../utils.js";

let {
	type = "button",
	class: className = "",
	onclick: userOnClick,
	children,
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
	data-slot="sidebar-trigger"
	data-sidebar="trigger"
	class={cn("cn-sidebar-trigger", className)}
	aria-label="Toggle Sidebar"
	aria-expanded={sidebar ? (sidebar.isMobile ? sidebar.openMobile : sidebar.open) : undefined}
	{type}
	{...rest}
	onclick={handleClick}
>
	{#if children}
		{@render children()}
	{:else}
		<svg
			aria-hidden="true"
			class="cn-sidebar-trigger-svg"
			width="16"
			height="16"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
		>
			<rect width="18" height="18" x="3" y="3" rx="2" />
			<path d="M9 3v18" />
		</svg>
		<span class="sr-only">Toggle Sidebar</span>
	{/if}
</button>
