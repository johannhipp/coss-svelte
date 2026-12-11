<script lang="ts">
import { ChatReplyPreview, type ChatReplyTarget } from "coss-svelte";
import ChatDemoMessageBody from "./ChatDemoMessageBody.svelte";
import ChatMemberAvatar from "./ChatMemberAvatar.svelte";
import { CHAT_MEMBERS, type ChatDemoMessageItem } from "./chat-demo-state.js";

export type ChatReplyFocusTarget = ChatReplyTarget & {
	messageId: number;
	expanded: boolean;
};

let {
	target,
	message,
	replyMessage,
	dismissReason = "cancel",
	active = true,
	onCancel,
	onExitComplete,
}: {
	target: ChatReplyFocusTarget;
	message: ChatDemoMessageItem;
	replyMessage?: ChatDemoMessageItem;
	dismissReason?: "cancel" | "send";
	active?: boolean;
	onCancel: () => void;
	onExitComplete?: () => void;
} = $props();

let own = $derived(message.author === "you");
let authorName = $derived(CHAT_MEMBERS[message.author].name);
</script>

<ChatReplyPreview
	{target}
	side={own ? "outgoing" : "incoming"}
	author={own ? "your message" : authorName}
	replyLabel={own ? "Reply to your message" : `Reply to ${authorName}`}
	cancelLabel="Cancel reply"
	{dismissReason}
	{active}
	{onCancel}
	{onExitComplete}
>
	{#snippet avatar()}
		<ChatMemberAvatar member={message.author} />
	{/snippet}

	<ChatDemoMessageBody
		focused
		defaultExpanded={target.expanded}
		{message}
		{replyMessage}
	/>
</ChatReplyPreview>
