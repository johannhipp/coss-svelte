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
		sidebar?.toggle();
	}
}
</script>

<button
	data-slot="sidebar-trigger"
	data-sidebar="trigger"
	class={cn("cn-sidebar-trigger", className)}
	aria-label="Toggle Sidebar"
	aria-expanded={sidebar?.open}
	{type}
	{...rest}
	onclick={handleClick}
>
	{#if children}
		{@render children()}
	{:else}
		<span class="cn-sidebar-trigger-icon" aria-hidden="true"></span>
		<span class="sr-only">Toggle Sidebar</span>
	{/if}
</button>
