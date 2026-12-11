<script lang="ts">
import { Tooltip as TooltipPrimitive } from "bits-ui";
import type { ComponentProps, Snippet } from "svelte";
import { setTooltipProviderContext } from "../internal/tooltip-context.js";
import { cn } from "../utils.js";

type Props = Omit<ComponentProps<typeof TooltipPrimitive.Provider>, "children"> & {
	class?: string;
	children?: Snippet;
};

let { class: className = "", children, ...rest }: Props = $props();

setTooltipProviderContext();
</script>

<TooltipPrimitive.Provider {...rest}>
	{#if className}
		<span data-slot="tooltip-provider" class={cn("cn-tooltip-provider", className)}>
			{@render children?.()}
		</span>
	{:else}
		{@render children?.()}
	{/if}
</TooltipPrimitive.Provider>
