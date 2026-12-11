<script lang="ts">
import { Collapsible as CollapsiblePrimitive } from "bits-ui";
import type { ComponentProps, Snippet } from "svelte";
import { cn } from "../utils.js";

type Props = Omit<ComponentProps<typeof CollapsiblePrimitive.Content>, "children" | "child"> & {
	class?: string;
	children?: Snippet;
	forceMount?: boolean;
};

let {
	ref = $bindable(null),
	class: className = "",
	children,
	forceMount = true,
	...rest
}: Props = $props();
</script>

<CollapsiblePrimitive.Content
	bind:ref
	data-slot="collapsible-content"
	class={cn("cn-collapsible-content", className)}
	{forceMount}
	{...rest}
>
	{#snippet child({ props, open })}
		<div {...props} inert={!open ? true : undefined} aria-hidden={!open ? "true" : undefined}>
			<div class="cn-collapsible-content-inner">
				{@render children?.()}
			</div>
		</div>
	{/snippet}
</CollapsiblePrimitive.Content>
