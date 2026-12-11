<script lang="ts">
import type { NativeProps } from "../internal/props.js";
import { cn } from "../utils.js";

type Props = NativeProps & {
	showIcon?: boolean;
	width?: string;
};

let { showIcon = false, width, class: className = "", ...rest }: Props = $props();
</script>

<div
	data-slot="sidebar-menu-skeleton"
	data-sidebar="menu-skeleton"
	class={cn("cn-sidebar-menu-skeleton", className)}
	{...rest}
>
	{#if showIcon}
		<span data-sidebar="menu-skeleton-icon" class="cn-sidebar-menu-skeleton-icon"></span>
	{/if}
	<span
		data-sidebar="menu-skeleton-text"
		class="cn-sidebar-menu-skeleton-text"
		style={width ? `--skeleton-width: ${width};` : undefined}
	></span>
</div>
