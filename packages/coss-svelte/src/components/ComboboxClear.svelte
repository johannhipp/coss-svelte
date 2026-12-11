<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLButtonAttributes } from "svelte/elements";
import { cn } from "../utils.js";

let {
	type = "button",
	class: className = "",
	children,
	...rest
}: HTMLButtonAttributes & { class?: string; children?: Snippet } = $props();
</script>

<button
	data-slot="combobox-clear"
	class={cn("cn-combobox-clear", className)}
	{type}
	{...rest}
>
	{@render children?.()}
</button>
