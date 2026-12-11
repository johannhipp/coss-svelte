<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import { cn } from "../utils.js";

type Props = Omit<HTMLAttributes<HTMLDivElement>, "children" | "class"> & {
	ref?: HTMLDivElement | null;
	class?: string;
	children?: Snippet;
};

let {
	ref = $bindable(null),
	role = "status",
	class: className = "",
	children,
	...rest
}: Props = $props();
</script>

<div
	bind:this={ref}
	{...rest}
	{role}
	data-slot="composer-status"
	class={cn("cn-composer-status", className)}
>
	{@render children?.()}
</div>
