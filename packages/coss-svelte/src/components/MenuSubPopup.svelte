<script lang="ts">
import { DropdownMenu as MenuPrimitive } from "bits-ui";
import type { ComponentProps, Snippet } from "svelte";
import { cn } from "../utils.js";

type PortalOptions = Omit<ComponentProps<typeof MenuPrimitive.Portal>, "children">;
type Props = Omit<ComponentProps<typeof MenuPrimitive.SubContent>, "children" | "child"> & {
	portalProps?: PortalOptions;
	class?: string;
	children?: Snippet;
};

let {
	ref = $bindable(null),
	portalProps = {},
	sideOffset = 4,
	collisionPadding = 8,
	class: className = "",
	children,
	...rest
}: Props = $props();
</script>

<MenuPrimitive.Portal {...portalProps}>
	<MenuPrimitive.SubContent
		bind:ref
		data-slot="menu-sub-popup"
		class={cn("cn-menu-sub-popup", className)}
		{sideOffset}
		{collisionPadding}
		{...rest}
	>
		{@render children?.()}
	</MenuPrimitive.SubContent>
</MenuPrimitive.Portal>
