<script lang="ts">
import { ChatCollapsibleMessage, ChatMessageText, ChatReplyReference } from "coss-svelte";
import {
	CHAT_MEMBERS,
	type ChatDemoMessageItem,
	getMessagePreview,
	MENTION_HANDLES,
} from "./chat-demo-state.js";

let {
	message,
	replyMessage,
	onJump,
	open = $bindable<boolean | undefined>(undefined),
	focused = false,
	defaultExpanded = false,
}: {
	message: ChatDemoMessageItem;
	replyMessage?: ChatDemoMessageItem;
	onJump?: (id: number) => void;
	open?: boolean | undefined;
	focused?: boolean;
	defaultExpanded?: boolean;
} = $props();

let own = $derived(message.author === "you");
</script>

{#if message.forwarded}
	<span class="text-xs italic opacity-65">Forwarded</span>
{/if}

{#if message.replyTo}
	<ChatReplyReference
		author={replyMessage ? CHAT_MEMBERS[replyMessage.author].name : "Original message"}
		preview={replyMessage ? getMessagePreview(replyMessage) : "Message unavailable"}
		onclick={() => {
			if (!focused && onJump) {
				onJump(message.replyTo ?? message.id);
			}
		}}
		disabled={!replyMessage || !onJump || focused}
	/>
{/if}

{#if focused}
	<ChatCollapsibleMessage
		open={defaultExpanded}
		text={message.text}
		side={own ? "outgoing" : "incoming"}
		showMoreLabel="Show more"
		showLessLabel="Show less"
	>
		{#snippet renderText(content)}
			<ChatMessageText text={content} mentions={MENTION_HANDLES} />
		{/snippet}
	</ChatCollapsibleMessage>
{:else if open !== undefined}
	<ChatCollapsibleMessage
		bind:open
		text={message.text}
		side={own ? "outgoing" : "incoming"}
		showMoreLabel="Show more"
		showLessLabel="Show less"
	>
		{#snippet renderText(content)}
			<ChatMessageText text={content} mentions={MENTION_HANDLES} />
		{/snippet}
	</ChatCollapsibleMessage>
{:else}
	<ChatCollapsibleMessage
		text={message.text}
		side={own ? "outgoing" : "incoming"}
		showMoreLabel="Show more"
		showLessLabel="Show less"
	>
		{#snippet renderText(content)}
			<ChatMessageText text={content} mentions={MENTION_HANDLES} />
		{/snippet}
	</ChatCollapsibleMessage>
{/if}
