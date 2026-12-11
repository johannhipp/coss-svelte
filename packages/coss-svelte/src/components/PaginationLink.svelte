<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLAnchorAttributes } from "svelte/elements";
import { cn } from "../utils.js";

type Props = Omit<HTMLAnchorAttributes, "children" | "class"> & {
	isActive?: boolean;
	class?: string;
	children?: Snippet;
};

let { class: className = "", isActive = false, children, ...rest }: Props = $props();
</script>

<a
	data-slot="pagination-link"
	data-active={isActive ? "true" : undefined}
	aria-current={isActive ? "page" : undefined}
	class={cn("cn-pagination-button", className)}
	{...rest}
>
	{@render children?.()}
</a>
