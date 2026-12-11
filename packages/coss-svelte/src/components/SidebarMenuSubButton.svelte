<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLAnchorAttributes } from "svelte/elements";
import { cn } from "../utils.js";

type Props = Omit<HTMLAnchorAttributes, "children" | "class" | "href"> & {
	href?: string;
	isActive?: boolean;
	size?: "sm" | "md" | "lg";
	class?: string;
	children?: Snippet;
};

let {
	href = "#",
	isActive = false,
	size = "md",
	class: className = "",
	children,
	...rest
}: Props = $props();
</script>

<a
	data-slot="sidebar-menu-sub-button"
	data-sidebar="menu-sub-button"
	data-active={isActive}
	data-size={size}
	class={cn("cn-sidebar-menu-sub-button", className)}
	{href}
	{...rest}
>
	{@render children?.()}
</a>
