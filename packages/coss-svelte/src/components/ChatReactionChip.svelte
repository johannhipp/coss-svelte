<script lang="ts">
import type { ComponentProps, Snippet } from "svelte";
import { createChatPopupDismissal } from "../internal/chat-popup-dismissal.svelte.js";
import { mergeTriggerProps } from "../internal/props.js";
import { cn } from "../utils.js";
import Popover from "./Popover.svelte";
import PopoverPopup from "./PopoverPopup.svelte";
import PopoverTrigger from "./PopoverTrigger.svelte";
import Toggle from "./Toggle.svelte";

type PopoverPopupProps = ComponentProps<typeof PopoverPopup>;

type Props = {
	animateEntrance?: boolean;
	emoji: string;
	count: number;
	selected: boolean;
	label: string;
	onClick: () => void;
	reactorContent?: Snippet;
	reactorLabel?: string;
	popupAlign?: PopoverPopupProps["align"];
	class?: string;
};

let {
	animateEntrance = false,
	emoji,
	count,
	selected,
	label,
	onClick,
	reactorContent,
	reactorLabel,
	popupAlign,
	class: className = "",
}: Props = $props();

let animateReaction = $state(false);
// Capture initial selected prop so only transitions from unselected -> selected bounce.
// svelte-ignore state_referenced_locally
let previouslySelected = selected;

$effect(() => {
	if (selected && !previouslySelected) {
		animateReaction = true;
	} else if (!selected) {
		animateReaction = false;
	}
	previouslySelected = selected;
});

let open = $state(false);
let triggerRef = $state<HTMLButtonElement | null>(null);
let anchorRef = $state<HTMLSpanElement | null>(null);
let popupRef = $state<HTMLDivElement | null>(null);
let holdTimer: ReturnType<typeof setTimeout> | null = null;
let touchOrigin: { x: number; y: number } | null = null;
let suppressClick = false;

function clearHold() {
	if (holdTimer !== null) {
		clearTimeout(holdTimer);
		holdTimer = null;
	}
}

$effect(() => clearHold);

createChatPopupDismissal({
	isActive: () => open,
	getTrigger: () => triggerRef,
	onDismiss: () => {
		clearHold();
		if (touchOrigin) suppressClick = true;
		touchOrigin = null;
		open = false;
	},
});

function handleToggleChange() {
	if (suppressClick) {
		suppressClick = false;
		return;
	}
	onClick();
}

function handleOpenChange(nextOpen: boolean) {
	if (
		nextOpen &&
		typeof window !== "undefined" &&
		!touchOrigin &&
		!triggerRef?.matches(":focus-visible") &&
		!window.matchMedia?.("(hover: hover) and (pointer: fine)").matches
	) {
		return;
	}
	open = nextOpen;
}
</script>

<span
	data-slot="chat-reaction-chip-wrap"
	data-entrance={animateEntrance ? "" : undefined}
	class="cn-chat-reaction-chip-wrap"
>
	{#if !reactorContent}
		<Toggle
			bind:ref={triggerRef}
			data-slot="chat-reaction-chip"
			aria-label={label}
			pressed={selected}
			onPressedChange={handleToggleChange}
			class={cn("cn-chat-reaction-chip", className)}
		>
			<span
				class={cn("cn-chat-reaction-emoji", animateReaction && "cn-chat-reaction-emoji-pop")}
				onanimationend={() => {
					animateReaction = false;
				}}
			>
				{emoji}
			</span>
			<span class="cn-chat-reaction-count">{count}</span>
		</Toggle>
	{:else}
		<Popover {open} onOpenChange={handleOpenChange}>
			<span bind:this={anchorRef} class="cn-chat-reaction-anchor">
				<PopoverTrigger openOnHover openDelay={300} closeDelay={150}>
					{#snippet child({ props: popoverProps })}
						{@const { onclick: _ignorePopoverClick, ...hoverFocusProps } = popoverProps}
						{@const merged = mergeTriggerProps(hoverFocusProps, {
							onfocus: (event: FocusEvent) => {
								const el = event.currentTarget;
								if (el instanceof HTMLElement && el.matches(":focus-visible") && !touchOrigin) {
									open = true;
								}
							},
							onblur: (event: FocusEvent) => {
								if (
									!(event.relatedTarget instanceof Node) ||
									!popupRef?.contains(event.relatedTarget)
								) {
									open = false;
								}
							},
							onkeydown: (event: KeyboardEvent) => {
								if (event.key === "Enter" || event.key === " ") {
									suppressClick = false;
								}
							},
							onpointerdown: (event: PointerEvent) => {
								suppressClick = false;
								if (event.pointerType !== "touch" || !event.isPrimary) return;
								touchOrigin = { x: event.clientX, y: event.clientY };
								clearHold();
								holdTimer = setTimeout(() => {
									holdTimer = null;
									suppressClick = true;
									open = true;
								}, 500);
							},
							onpointermove: (event: PointerEvent) => {
								if (
									!touchOrigin ||
									Math.hypot(event.clientX - touchOrigin.x, event.clientY - touchOrigin.y) <= 8
								) {
									return;
								}
								clearHold();
								suppressClick = true;
								touchOrigin = null;
								open = false;
							},
							onpointerup: () => {
								clearHold();
								touchOrigin = null;
							},
							onpointercancel: () => {
								clearHold();
								touchOrigin = null;
								suppressClick = true;
								open = false;
							},
							oncontextmenu: (event: MouseEvent) => {
								if (touchOrigin || suppressClick) event.preventDefault();
							},
						})}
						<Toggle
							{...merged}
							bind:ref={triggerRef}
							data-slot="chat-reaction-chip"
							aria-label={label}
							pressed={selected}
							onPressedChange={handleToggleChange}
							class={cn(
								"cn-chat-reaction-chip",
								typeof merged.class === "string" ? merged.class : "",
								className
							)}
						>
							<span
								class={cn(
									"cn-chat-reaction-emoji",
									animateReaction && "cn-chat-reaction-emoji-pop"
								)}
								onanimationend={() => {
									animateReaction = false;
								}}
							>
								{emoji}
							</span>
							<span class="cn-chat-reaction-count">{count}</span>
						</Toggle>
					{/snippet}
				</PopoverTrigger>
			</span>
			<PopoverPopup
				bind:ref={popupRef}
				customAnchor={anchorRef ?? undefined}
				align={popupAlign}
				trapFocus={false}
				onOpenAutoFocus={(event) => event.preventDefault()}
				onCloseAutoFocus={(event) => event.preventDefault()}
				aria-label={reactorLabel}
				class="cn-chat-reaction-reactor-popup"
			>
				{@render reactorContent()}
			</PopoverPopup>
		</Popover>
	{/if}
</span>
