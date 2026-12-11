<script lang="ts">
import { Dialog as DialogPrimitive } from "bits-ui";
import type { ComponentProps, Snippet } from "svelte";
import { cn } from "../utils.js";

type PortalOptions = Omit<ComponentProps<typeof DialogPrimitive.Portal>, "children">;
type Props = Omit<ComponentProps<typeof DialogPrimitive.Content>, "child" | "children"> & {
	position?: "bottom" | "right";
	portalProps?: PortalOptions;
	class?: string;
	children?: Snippet;
};

let {
	ref = $bindable(null),
	position = "bottom",
	portalProps = {},
	interactOutsideBehavior = "close",
	class: className = "",
	children,
	...rest
}: Props = $props();
</script>

<DialogPrimitive.Portal {...portalProps}>
	<DialogPrimitive.Overlay data-slot="drawer-overlay" class="cn-dialog-overlay" />
	<DialogPrimitive.Content
		bind:ref
		{...rest}
		data-slot="drawer-popup"
		data-position={position}
		class={cn("cn-drawer", position === "right" && "cn-drawer-right", className)}
		{interactOutsideBehavior}
	>
		{@render children?.()}
	</DialogPrimitive.Content>
</DialogPrimitive.Portal>
