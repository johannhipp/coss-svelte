<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import { cn } from "../utils.js";

type Props = Omit<HTMLAttributes<HTMLDivElement>, "children" | "class"> & {
	ref?: HTMLDivElement | null;
	align?: "start" | "end";
	class?: string;
	children?: Snippet;
};

let {
	ref = $bindable(null),
	align = "start",
	class: className = "",
	children,
	...rest
}: Props = $props();
</script>

<div
	bind:this={ref}
	{...rest}
	data-align={align}
	data-slot="composer-action-group"
	class={cn("cn-composer-action-group", className)}
>
	{@render children?.()}
</div>
