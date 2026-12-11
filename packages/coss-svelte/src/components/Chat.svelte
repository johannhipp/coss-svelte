<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import { cn } from "../utils.js";

type Props = Omit<HTMLAttributes<HTMLElement>, "children" | "class"> & {
	ref?: HTMLElement | null;
	class?: string;
	children?: Snippet;
};

let { ref = $bindable(null), class: className = "", children, ...rest }: Props = $props();
</script>

<section bind:this={ref} {...rest} data-slot="chat" class={cn("cn-chat", className)}>
	{@render children?.()}
</section>
