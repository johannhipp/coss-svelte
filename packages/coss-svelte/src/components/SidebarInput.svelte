<script lang="ts">
import type { HTMLInputAttributes } from "svelte/elements";
import { cn } from "../utils.js";

type Props = Omit<HTMLInputAttributes, "class"> & {
	class?: string;
};

let { class: className = "", ...rest }: Props = $props();
</script>

<input
	data-slot="sidebar-input"
	data-sidebar="input"
	class={cn("cn-sidebar-input", className)}
	{...rest}
/>
