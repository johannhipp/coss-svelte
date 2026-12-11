<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import { cn } from "../utils.js";

type Props = Omit<HTMLAttributes<HTMLDivElement>, "children" | "class"> & {
	ref?: HTMLDivElement | null;
	align?: "start" | "end";
	variant?: "default" | "muted";
	grouped?: boolean;
	class?: string;
	children?: Snippet;
};

let {
	ref = $bindable(null),
	align = "start",
	variant = "default",
	grouped = false,
	class: className = "",
	children,
	...rest
}: Props = $props();
</script>

<div
	bind:this={ref}
	{...rest}
	data-slot="chat-bubble"
	data-align={align}
	data-variant={variant}
	data-grouped={grouped ? "" : undefined}
	class={cn("cn-chat-bubble", className)}
>
	{@render children?.()}
</div>
