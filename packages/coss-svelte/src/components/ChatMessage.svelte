<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import type { ChatMessageSide } from "../chat-utils.js";
import { cn } from "../utils.js";
import ChatBubbleReactions from "./ChatBubbleReactions.svelte";
import ChatMessageAvatar from "./ChatMessageAvatar.svelte";
import ChatMessageBubble from "./ChatMessageBubble.svelte";
import ChatMessageContent from "./ChatMessageContent.svelte";
import ChatMessageFooter from "./ChatMessageFooter.svelte";
import ChatMessageHeader from "./ChatMessageHeader.svelte";
import ChatMessageLayout from "./ChatMessageLayout.svelte";
import ChatMessageText from "./ChatMessageText.svelte";

type Props = Omit<HTMLAttributes<HTMLElement>, "children" | "class"> & {
	ref?: HTMLElement | null;
	side: ChatMessageSide;
	author?: string;
	authorContent?: Snippet;
	avatar?: Snippet;
	grouped?: boolean;
	lifted?: boolean;
	text?: string;
	mentions?: readonly string[];
	actions?: Snippet;
	reactions?: Snippet;
	footer?: Snippet;
	bubble?: boolean;
	bubbleRef?: HTMLDivElement | null;
	bubbleClass?: string;
	animateEntrance?: boolean;
	highlighted?: boolean;
	onAnimationComplete?: () => void;
	class?: string;
	children?: Snippet;
};

let {
	ref = $bindable(null),
	side,
	author,
	authorContent,
	avatar,
	grouped = false,
	lifted = false,
	text,
	mentions = [],
	actions,
	reactions,
	footer,
	bubble = true,
	bubbleRef = $bindable(null),
	bubbleClass = "",
	animateEntrance = false,
	highlighted = false,
	onAnimationComplete,
	class: className = "",
	children,
	...rest
}: Props = $props();

let own = $derived(side === "outgoing");
</script>

<ChatMessageLayout bind:ref align={own ? "end" : "start"} class={className} {...rest}>
	{#if !own && !grouped && (authorContent || author)}
		<ChatMessageHeader class={lifted ? "cn-chat-invisible" : ""}>
			{#if authorContent}
				{@render authorContent()}
			{:else}
				{author}
			{/if}
		</ChatMessageHeader>
	{/if}
	{#if !own && avatar}
		<ChatMessageAvatar class={lifted ? "cn-chat-invisible" : ""}>
			{#if !grouped}
				{@render avatar()}
			{/if}
		</ChatMessageAvatar>
	{/if}
	<ChatMessageContent>
		{#if bubble}
			<div class={cn("cn-chat-message-row", own && "cn-chat-message-row-outgoing")}>
				<div class="cn-chat-message-bubble-wrap">
					<ChatMessageBubble
						bind:ref={bubbleRef}
						{side}
						firstInGroup={!grouped}
						{animateEntrance}
						{highlighted}
						{onAnimationComplete}
						class={cn(lifted && "cn-chat-invisible", bubbleClass)}
					>
						{#if children}
							{@render children()}
						{:else if text !== undefined}
							<ChatMessageText {text} {mentions} />
						{/if}
					</ChatMessageBubble>
				</div>
				{@render actions?.()}
			</div>
		{:else}
			{@render children?.()}
		{/if}
		{#if reactions}
			<ChatBubbleReactions>{@render reactions()}</ChatBubbleReactions>
		{/if}
		{#if footer}
			<ChatMessageFooter>{@render footer()}</ChatMessageFooter>
		{/if}
	</ChatMessageContent>
</ChatMessageLayout>
