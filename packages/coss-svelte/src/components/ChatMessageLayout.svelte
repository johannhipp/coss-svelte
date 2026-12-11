<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import { cn } from "../utils.js";

type Props = Omit<HTMLAttributes<HTMLElement>, "children" | "class"> & {
	ref?: HTMLElement | null;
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

<article
	bind:this={ref}
	{...rest}
	data-slot="chat-message"
	data-align={align}
	class={cn("cn-chat-message-layout", className)}
>
	{@render children?.()}
</article>
