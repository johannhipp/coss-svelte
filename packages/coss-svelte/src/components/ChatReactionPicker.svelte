<script lang="ts">
import type { ComponentProps } from "svelte";
import type { ChatReactionOption } from "../chat-utils.js";
import { createChatPopupDismissal } from "../internal/chat-popup-dismissal.svelte.js";
import { mergeTriggerProps } from "../internal/props.js";
import { cn } from "../utils.js";
import Button from "./Button.svelte";
import Popover from "./Popover.svelte";
import PopoverPopup from "./PopoverPopup.svelte";
import PopoverTrigger from "./PopoverTrigger.svelte";
import ToolbarButton from "./ToolbarButton.svelte";
import Tooltip from "./Tooltip.svelte";
import TooltipPopup from "./TooltipPopup.svelte";
import TooltipTrigger from "./TooltipTrigger.svelte";

type PopoverPopupProps = ComponentProps<typeof PopoverPopup>;

type Props = {
	inToolbar?: boolean;
	options: readonly ChatReactionOption[];
	selectedEmojis: readonly string[];
	triggerLabel: string;
	triggerTooltip: string;
	popupLabel: string;
	popupAlign?: PopoverPopupProps["align"];
	popupAnchor?: HTMLElement | null;
	onSelect: (emoji: string) => void;
};

let {
	inToolbar = false,
	options,
	selectedEmojis,
	triggerLabel,
	triggerTooltip,
	popupLabel,
	popupAlign,
	popupAnchor,
	onSelect,
}: Props = $props();

let open = $state(false);
let triggerRef = $state<HTMLButtonElement | null>(null);
let openedByKeyboard = $state(false);

createChatPopupDismissal({
	isActive: () => open,
	getTrigger: () => triggerRef,
	onDismiss: () => {
		open = false;
	},
});
</script>

<Popover bind:open>
	<Tooltip>
		<TooltipTrigger>
			{#snippet child({ props: tooltipProps })}
				<PopoverTrigger>
					{#snippet child({ props: popoverProps })}
						{#if inToolbar}
							<ToolbarButton>
								{#snippet child({ props: toolbarProps })}
									{@const merged = mergeTriggerProps(toolbarProps, tooltipProps, popoverProps, {
										onmousedown: (event: MouseEvent) => {
											if (event.button === 0) event.preventDefault();
											openedByKeyboard = false;
										},
										onkeydown: (event: KeyboardEvent) => {
											if (event.key === "Enter" || event.key === " ") {
												openedByKeyboard = true;
											}
										},
									})}
									<button
										bind:this={triggerRef}
										{...merged}
										type="button"
										aria-label={triggerLabel}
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
											<path d="M22 11v1a10 10 0 1 1-9-10" />
											<path d="M8 14s1.5 2 4 2 4-2 4-2" />
											<line x1="9" x2="9.01" y1="9" y2="9" />
											<line x1="15" x2="15.01" y1="9" y2="9" />
											<path d="M16 5h6" />
											<path d="M19 2v6" />
										</svg>
									</button>
								{/snippet}
							</ToolbarButton>
						{:else}
							{@const merged = mergeTriggerProps(tooltipProps, popoverProps, {
								onmousedown: (event: MouseEvent) => {
									if (event.button === 0) event.preventDefault();
									openedByKeyboard = false;
								},
								onkeydown: (event: KeyboardEvent) => {
									if (event.key === "Enter" || event.key === " ") {
										openedByKeyboard = true;
									}
								},
							})}
							<button
								bind:this={triggerRef}
								{...merged}
								type="button"
								aria-label={triggerLabel}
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
									<path d="M22 11v1a10 10 0 1 1-9-10" />
									<path d="M8 14s1.5 2 4 2 4-2 4-2" />
									<line x1="9" x2="9.01" y1="9" y2="9" />
									<line x1="15" x2="15.01" y1="9" y2="9" />
									<path d="M16 5h6" />
									<path d="M19 2v6" />
								</svg>
							</button>
						{/if}
					{/snippet}
				</PopoverTrigger>
			{/snippet}
		</TooltipTrigger>
		<TooltipPopup>{triggerTooltip}</TooltipPopup>
	</Tooltip>
	<PopoverPopup
		customAnchor={popupAnchor ?? undefined}
		side="top"
		align={popupAlign}
		aria-label={popupLabel}
		onOpenAutoFocus={(event) => {
			if (!openedByKeyboard) event.preventDefault();
		}}
		onCloseAutoFocus={(event) => {
			if (!openedByKeyboard) event.preventDefault();
		}}
		class="cn-chat-reaction-picker-popup"
	>
		<div class="cn-chat-reaction-picker-row">
			{#each options as option (option.emoji)}
				<Button
					aria-label={option.label}
					aria-pressed={selectedEmojis.includes(option.emoji)}
					variant="ghost"
					size="icon-lg"
					class="cn-chat-reaction-option"
					onmousedown={(event: MouseEvent) => {
						if (event.button === 0) event.preventDefault();
					}}
					onclick={() => {
						onSelect(option.emoji);
						open = false;
					}}
				>
					<span aria-hidden="true" class="cn-chat-reaction-option-emoji">
						{option.emoji}
					</span>
				</Button>
			{/each}
		</div>
	</PopoverPopup>
</Popover>
