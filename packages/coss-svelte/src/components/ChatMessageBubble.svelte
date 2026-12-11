<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import type { ChatMessageSide } from "../chat-utils.js";
import { cn } from "../utils.js";
import ChatBubble from "./ChatBubble.svelte";

type Props = Omit<HTMLAttributes<HTMLDivElement>, "children" | "class"> & {
	ref?: HTMLDivElement | null;
	side: ChatMessageSide;
	firstInGroup?: boolean;
	animateEntrance?: boolean;
	highlighted?: boolean;
	onAnimationComplete?: () => void;
	class?: string;
	children?: Snippet;
};

let {
	ref = $bindable(null),
	side,
	firstInGroup = true,
	animateEntrance = false,
	highlighted = false,
	onAnimationComplete,
	class: className = "",
	children,
	onanimationend,
	...rest
}: Props = $props();

$effect(() => {
	if (!highlighted || typeof window === "undefined") return;
	if (!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
	const timer = setTimeout(() => onAnimationComplete?.(), 0);
	return () => clearTimeout(timer);
});

function handleAnimationEnd(
	event: AnimationEvent & { currentTarget: EventTarget & HTMLDivElement }
) {
	onanimationend?.(event);
	if (event.target === event.currentTarget) {
		onAnimationComplete?.();
	}
}
</script>

<ChatBubble
	bind:ref
	{...rest}
	align={side === "outgoing" ? "end" : "start"}
	variant={side === "outgoing" ? "default" : "muted"}
	grouped={!firstInGroup}
	data-slot="chat-message-bubble"
	data-side={side}
	data-entrance={animateEntrance ? "" : undefined}
	data-highlighted={highlighted ? "" : undefined}
	class={cn("cn-chat-message-bubble", className)}
	onanimationend={handleAnimationEnd}
>
	{@render children?.()}
	{#if highlighted}
		<div aria-hidden="true" class="cn-chat-bubble-highlight-ring"></div>
	{/if}
</ChatBubble>
