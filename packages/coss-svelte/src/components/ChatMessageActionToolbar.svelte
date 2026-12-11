<script lang="ts">
import type { Snippet } from "svelte";
import type { ChatMessageSide } from "../chat-utils.js";
import { createChatPopupDismissal } from "../internal/chat-popup-dismissal.svelte.js";
import { mergeTriggerProps } from "../internal/props.js";
import { cn } from "../utils.js";
import Menu from "./Menu.svelte";
import MenuPopup from "./MenuPopup.svelte";
import MenuTrigger from "./MenuTrigger.svelte";
import Toolbar from "./Toolbar.svelte";
import ToolbarButton from "./ToolbarButton.svelte";
import Tooltip from "./Tooltip.svelte";
import TooltipPopup from "./TooltipPopup.svelte";
import TooltipTrigger from "./TooltipTrigger.svelte";

type Props = {
	side: ChatMessageSide;
	toolbarLabel: string;
	reactionPicker?: Snippet<[HTMLElement | null]>;
	onReply?: () => void;
	replyLabel?: string;
	replyTooltip?: string;
	menuChildren?: Snippet;
	moreLabel?: string;
	moreTooltip?: string;
	menuTriggerRef?: HTMLButtonElement | null;
	class?: string;
};

let {
	side,
	toolbarLabel,
	reactionPicker,
	onReply,
	replyLabel = "Reply",
	replyTooltip = "Reply",
	menuChildren,
	moreLabel = "More actions",
	moreTooltip = "More",
	menuTriggerRef = $bindable(null),
	class: className = "",
}: Props = $props();

let menuOpen = $state(false);
let toolbarRef = $state<HTMLDivElement | null>(null);

createChatPopupDismissal({
	isActive: () => menuOpen,
	getTrigger: () => menuTriggerRef,
	onDismiss: () => {
		menuOpen = false;
	},
});
</script>

{#if reactionPicker || onReply || menuChildren}
	<Toolbar
		bind:ref={toolbarRef}
		aria-label={toolbarLabel}
		data-slot="chat-message-action-toolbar"
		class={cn("cn-chat-message-action-toolbar", className)}
	>
		{@render reactionPicker?.(toolbarRef)}
		{#if onReply}
			<Tooltip>
				<TooltipTrigger>
					{#snippet child({ props: tooltipProps })}
						<ToolbarButton>
							{#snippet child({ props: toolbarProps })}
								{@const merged = mergeTriggerProps(toolbarProps, tooltipProps, {
									onmousedown: (event: MouseEvent) => {
										if (event.button === 0) event.preventDefault();
									},
									onclick: () => onReply?.(),
								})}
								<button
									{...merged}
									type="button"
									aria-label={replyLabel}
									class={cn(
										"cn-button cn-button-ghost cn-button-icon-xs cn-chat-toolbar-btn",
										typeof merged.class === "string" ? merged.class : ""
									)}
								>
									<svg
										aria-hidden="true"
										width="14"
										height="14"
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										stroke-width="2"
										stroke-linecap="round"
										stroke-linejoin="round"
									>
										<polyline points="9 10 4 15 9 20" />
										<path d="M20 4v7a4 4 0 0 1-4 4H4" />
									</svg>
								</button>
							{/snippet}
						</ToolbarButton>
					{/snippet}
				</TooltipTrigger>
				<TooltipPopup>{replyTooltip}</TooltipPopup>
			</Tooltip>
		{/if}
		{#if menuChildren}
			<Menu bind:open={menuOpen}>
				<Tooltip>
					<TooltipTrigger>
						{#snippet child({ props: tooltipProps })}
							<ToolbarButton>
								{#snippet child({ props: toolbarProps })}
									<MenuTrigger>
										{#snippet child({ props: menuProps })}
											{@const merged = mergeTriggerProps(toolbarProps, tooltipProps, menuProps)}
											<button
												bind:this={menuTriggerRef}
												{...merged}
												type="button"
												aria-label={moreLabel}
												data-message-actions=""
												class={cn(
													"cn-button cn-button-ghost cn-button-icon-xs cn-chat-toolbar-btn",
													typeof merged.class === "string" ? merged.class : ""
												)}
											>
												<svg
													aria-hidden="true"
													width="14"
													height="14"
													viewBox="0 0 24 24"
													fill="none"
													stroke="currentColor"
													stroke-width="2"
													stroke-linecap="round"
													stroke-linejoin="round"
												>
													<circle cx="12" cy="12" r="1" />
													<circle cx="19" cy="12" r="1" />
													<circle cx="5" cy="12" r="1" />
												</svg>
											</button>
										{/snippet}
									</MenuTrigger>
								{/snippet}
							</ToolbarButton>
						{/snippet}
					</TooltipTrigger>
					<TooltipPopup>{moreTooltip}</TooltipPopup>
				</Tooltip>
				<MenuPopup
					customAnchor={toolbarRef ?? undefined}
					align={side === "outgoing" ? "start" : "end"}
				>
					{@render menuChildren()}
				</MenuPopup>
			</Menu>
		{/if}
	</Toolbar>
{/if}
