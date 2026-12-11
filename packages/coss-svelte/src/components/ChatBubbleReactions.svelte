<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import { cn } from "../utils.js";

type Props = Omit<HTMLAttributes<HTMLDivElement>, "children" | "class"> & {
	ref?: HTMLDivElement | null;
	class?: string;
	children?: Snippet;
};

let { ref = $bindable(null), class: className = "", children, ...rest }: Props = $props();
</script>

<div
	bind:this={ref}
	{...rest}
	data-slot="chat-bubble-reactions"
	class={cn("cn-chat-bubble-reactions", className)}
>
	{@render children?.()}
</div>
