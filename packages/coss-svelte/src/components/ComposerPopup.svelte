<script lang="ts">
import type { ComponentProps, Snippet } from "svelte";
import { getComposerState } from "../internal/composer-context.svelte.js";
import { cn } from "../utils.js";
import Popover from "./Popover.svelte";
import PopoverPopup from "./PopoverPopup.svelte";

type PopoverPopupProps = ComponentProps<typeof PopoverPopup>;
type Props = Omit<PopoverPopupProps, "children"> & {
	anchor?: HTMLElement | null;
	class?: string;
	children?: Snippet;
};

let {
	ref = $bindable(null),
	anchor,
	side = "top",
	align = "start",
	sideOffset = 6,
	alignOffset,
	portalProps = {},
	class: className = "",
	children,
	...rest
}: Props = $props();

const composer = getComposerState();

function handleOpenChange(nextOpen: boolean) {
	if (!nextOpen) {
		composer?.dismissSuggestions();
	}
}
</script>

<Popover open={Boolean(composer?.popupOpen)} onOpenChange={handleOpenChange}>
	<PopoverPopup
		bind:ref
		customAnchor={anchor ?? composer?.rootElement ?? undefined}
		{side}
		{align}
		{sideOffset}
		{alignOffset}
		{portalProps}
		trapFocus={false}
		preventScroll={false}
		onOpenAutoFocus={(event) => event.preventDefault()}
		onCloseAutoFocus={(event) => event.preventDefault()}
		data-slot="composer-popup"
		class={cn("cn-composer-popup", className)}
		{...rest}
	>
		{@render children?.()}
	</PopoverPopup>
</Popover>
