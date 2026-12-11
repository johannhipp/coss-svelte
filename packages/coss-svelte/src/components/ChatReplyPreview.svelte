<script lang="ts">
import type { Snippet } from "svelte";
import type { ChatMessageSide, ChatReplyTarget } from "../chat-utils.js";
import { mergeTriggerProps } from "../internal/props.js";
import { cn } from "../utils.js";
import ChatMessageBubble from "./ChatMessageBubble.svelte";
import ScrollArea from "./ScrollArea.svelte";
import ScrollAreaScrollbar from "./ScrollAreaScrollbar.svelte";
import ScrollAreaThumb from "./ScrollAreaThumb.svelte";
import ScrollAreaViewport from "./ScrollAreaViewport.svelte";
import Tooltip from "./Tooltip.svelte";
import TooltipPopup from "./TooltipPopup.svelte";
import TooltipTrigger from "./TooltipTrigger.svelte";

type Props = {
	target: ChatReplyTarget;
	side: ChatMessageSide;
	avatar?: Snippet;
	author: string;
	replyLabel: string;
	cancelLabel: string;
	dismissReason?: "cancel" | "send";
	active?: boolean;
	onCancel: () => void;
	onExitComplete?: () => void;
	children?: Snippet;
};

let {
	target,
	side,
	avatar,
	author,
	replyLabel,
	cancelLabel,
	dismissReason = "cancel",
	active = true,
	onCancel,
	onExitComplete,
	children,
}: Props = $props();

let anchorRef = $state<HTMLDivElement | null>(null);
let bubbleWrapRef = $state<HTMLDivElement | null>(null);
let motionRef = $state<HTMLDivElement | null>(null);
let origin = $state<number | null>(null);
let exiting = $state(false);
let own = $derived(side === "outgoing");

function measureOrigin(): number | null {
	if (!anchorRef || !bubbleWrapRef) return null;
	const destination = anchorRef.getBoundingClientRect();
	const sourceRect = target.source.getBoundingClientRect();
	return sourceRect.top - destination.top - bubbleWrapRef.offsetTop;
}

$effect(() => {
	void target;
	if (!anchorRef || !bubbleWrapRef) return;
	const measured = measureOrigin();
	if (measured === null) return;
	origin = measured;

	const el = motionRef;
	if (!el || typeof window === "undefined") return;
	const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
	if (active) {
		exiting = false;
		if (!reduced && typeof el.animate === "function") {
			el.animate([{ transform: `translateY(${measured}px)` }, { transform: "translateY(0px)" }], {
				duration: 350,
				easing: "cubic-bezier(0.3, 0.84, 0.24, 1)",
				fill: "both",
			});
		}
		return;
	}

	exiting = true;
	const returning = dismissReason === "cancel" && target.source.isConnected;
	if (reduced || typeof el.animate !== "function") {
		onExitComplete?.();
		return;
	}
	const animation = el.animate(
		returning
			? [
					{ transform: "translateY(0px)", opacity: 1 },
					{ transform: `translateY(${measured}px)`, opacity: 1 },
				]
			: [
					{ transform: "translateY(0px)", opacity: 1 },
					{ transform: "translateY(6px)", opacity: 0 },
				],
		{
			duration: returning ? 350 : 300,
			easing: returning ? "cubic-bezier(0.3, 0.84, 0.24, 1)" : "cubic-bezier(0.22, 1, 0.36, 1)",
			fill: "forwards",
		}
	);
	let cancelled = false;
	animation.finished
		.then(() => {
			if (!cancelled) onExitComplete?.();
		})
		.catch(() => {
			if (!cancelled) onExitComplete?.();
		});
	return () => {
		cancelled = true;
		animation.cancel();
	};
});
</script>

<button
	type="button"
	tabindex={-1}
	aria-label={cancelLabel}
	data-exiting={exiting ? "" : undefined}
	class="cn-chat-reply-backdrop"
	onclick={onCancel}
	onmousedown={(event) => {
		if (event.button === 0) event.preventDefault();
	}}
	onwheel={(event) => event.preventDefault()}
></button>

<div class="cn-chat-reply-overlay">
	<ScrollArea class="cn-chat-reply-scroll">
		<ScrollAreaViewport class="cn-chat-reply-viewport">
			<div class="cn-chat-reply-scroll-content">
				<div
					bind:this={anchorRef}
					data-slot="chat-reply-focus"
					class="cn-chat-reply-focus"
				>
					<div
						aria-hidden="true"
						data-exiting={exiting ? "" : undefined}
						class="cn-chat-reply-scrim"
					></div>
					<div
						bind:this={motionRef}
						class={cn(
							"cn-chat-reply-grid",
							own ? "cn-chat-reply-grid-own" : "cn-chat-reply-grid-incoming",
							origin === null && "cn-chat-invisible"
						)}
					>
						{#if !own}
							<div
								class={cn(
									"cn-chat-reply-avatar",
									!(active || target.firstInGroup) && "cn-chat-opacity-0"
								)}
							>
								{@render avatar?.()}
							</div>
						{/if}
						<div
							class={cn(
								"cn-chat-reply-label-row",
								own ? "cn-chat-reply-label-own" : "cn-chat-reply-label-incoming",
								!(active || (!own && target.firstInGroup)) && "cn-chat-opacity-0"
							)}
						>
							<span role="status" class="cn-chat-reply-label">
								{active ? replyLabel : author}
							</span>
						</div>
						<div
							bind:this={bubbleWrapRef}
							style={`width: ${target.width}px`}
							class={cn(
								"cn-chat-reply-bubble-wrap",
								own ? "cn-chat-reply-bubble-own" : "cn-chat-reply-bubble-incoming",
								target.firstInGroup &&
									(own ? "cn-chat-reply-first-own" : "cn-chat-reply-first-incoming")
							)}
						>
							<ChatMessageBubble
								side={own ? "outgoing" : "incoming"}
								firstInGroup={target.firstInGroup}
							>
								{@render children?.()}
							</ChatMessageBubble>
							<div
								data-exiting={exiting ? "" : undefined}
								class={cn(
									"cn-chat-reply-cancel-wrap",
									own ? "cn-chat-reply-cancel-own" : "cn-chat-reply-cancel-incoming"
								)}
							>
								<Tooltip>
									<TooltipTrigger>
										{#snippet child({ props: tooltipProps })}
											{@const merged = mergeTriggerProps(tooltipProps, {
												onmousedown: (event: MouseEvent) => {
													if (event.button === 0) event.preventDefault();
												},
												onclick: onCancel,
											})}
											<button
												{...merged}
												type="button"
												aria-label={cancelLabel}
												class={cn(
													"cn-button cn-button-outline cn-button-icon-xs cn-chat-reply-cancel-btn",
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
													<path d="M18 6 6 18" />
													<path d="m6 6 12 12" />
												</svg>
											</button>
										{/snippet}
									</TooltipTrigger>
									<TooltipPopup>{cancelLabel}</TooltipPopup>
								</Tooltip>
							</div>
						</div>
					</div>
				</div>
			</div>
		</ScrollAreaViewport>
		<ScrollAreaScrollbar orientation="vertical">
			<ScrollAreaThumb />
		</ScrollAreaScrollbar>
	</ScrollArea>
</div>
