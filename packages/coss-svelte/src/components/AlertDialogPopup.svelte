<script lang="ts">
import { AlertDialog as AlertDialogPrimitive } from "bits-ui";
import type { ComponentProps, Snippet } from "svelte";
import { cn } from "../utils.js";

type PortalOptions = Omit<ComponentProps<typeof AlertDialogPrimitive.Portal>, "children">;
type Props = Omit<
	ComponentProps<typeof AlertDialogPrimitive.Content>,
	"child" | "children" | "onInteractOutside"
> & {
	portalProps?: PortalOptions;
	class?: string;
	children?: Snippet;
};

let {
	ref = $bindable(null),
	portalProps = {},
	interactOutsideBehavior = "close",
	class: className = "",
	children,
	onOpenAutoFocus,
	...rest
}: Props = $props();

function handleOpenAutoFocus(event: Parameters<NonNullable<Props["onOpenAutoFocus"]>>[0]) {
	onOpenAutoFocus?.(event);
	if (!event.defaultPrevented) {
		event.preventDefault();
		ref?.focus();
	}
}
</script>

<AlertDialogPrimitive.Portal {...portalProps}>
	<AlertDialogPrimitive.Overlay data-slot="alert-dialog-overlay" class="cn-dialog-overlay" />
	<AlertDialogPrimitive.Content
		bind:ref
		{...rest}
		onOpenAutoFocus={handleOpenAutoFocus}
		data-slot="alert-dialog-popup"
		class={cn("cn-dialog cn-alert-dialog", className)}
		{interactOutsideBehavior}
	>
		{@render children?.()}
	</AlertDialogPrimitive.Content>
</AlertDialogPrimitive.Portal>
