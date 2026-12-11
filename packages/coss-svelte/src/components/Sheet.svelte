<script lang="ts">
import { Dialog as DialogPrimitive } from "bits-ui";
import type { ComponentProps, Snippet } from "svelte";
import { cn } from "../utils.js";

type Props = Omit<ComponentProps<typeof DialogPrimitive.Root>, "children" | "child"> & {
	open?: boolean;
	side?: "top" | "right" | "bottom" | "left";
	trigger?: string;
	title?: string;
	description?: string;
	class?: string;
	children?: Snippet;
};

let {
	open = $bindable(false),
	side = "right",
	trigger = "Open sheet",
	title = "",
	description = "",
	class: className = "",
	children: rootChildren,
	...rest
}: Props = $props();
</script>

<DialogPrimitive.Root bind:open {...rest}>
	{#if rootChildren}
		{@render rootChildren()}
	{:else if title || description}
		<DialogPrimitive.Trigger data-slot="sheet-trigger" class="cn-sheet-trigger">
			{trigger}
		</DialogPrimitive.Trigger>
		<DialogPrimitive.Portal>
			<DialogPrimitive.Overlay data-slot="sheet-overlay" class="cn-dialog-overlay" />
			<DialogPrimitive.Content
				data-slot="sheet-popup"
				data-side={side}
				class={cn("cn-sheet", `cn-sheet-${side}`, className)}
				interactOutsideBehavior="close"
			>
				<header data-slot="sheet-header" class="cn-sheet-header">
					{#if title}
						<DialogPrimitive.Title data-slot="sheet-title" class="cn-sheet-title">
							{title}
						</DialogPrimitive.Title>
					{/if}
					{#if description}
						<DialogPrimitive.Description data-slot="sheet-description" class="cn-sheet-description">
							{description}
						</DialogPrimitive.Description>
					{/if}
				</header>
				<div data-slot="sheet-panel" class="cn-sheet-panel"></div>
				<footer data-slot="sheet-footer" class="cn-sheet-footer">
					<DialogPrimitive.Close data-slot="sheet-close" class="cn-sheet-close">
						Close
					</DialogPrimitive.Close>
				</footer>
			</DialogPrimitive.Content>
		</DialogPrimitive.Portal>
	{/if}
</DialogPrimitive.Root>
