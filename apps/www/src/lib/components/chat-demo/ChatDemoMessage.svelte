<script lang="ts">
import { Copy, Info, Pin, Trash2 } from "@lucide/svelte";
import {
	Badge,
	Button,
	ChatDeliveryIndicator,
	ChatMessage,
	ChatMessageActionToolbar,
	ChatReactionChip,
	ChatReactionPicker,
	MenuItem,
	MenuSeparator,
} from "coss-svelte";
import { untrack } from "svelte";
import ChatDemoMessageBody from "./ChatDemoMessageBody.svelte";
import ChatMemberAvatar from "./ChatMemberAvatar.svelte";
import { DELIVERY_LABELS, getMessageDelivery } from "./chat-demo-receipts.js";
import {
	CHAT_EMOJI,
	CHAT_MEMBERS,
	type ChatDemoMessageItem,
	getMessageDeletionReason,
	getMessagePreview,
	type MemberId,
} from "./chat-demo-state.js";

let {
	message,
	recipients,
	entering = false,
	onEntranceEnd,
	replyMessage,
	grouped = false,
	groupEnd = true,
	pinned = false,
	highlighted = false,
	replyLifted = false,
	domId,
	onReply,
	onReact,
	onPin,
	onDelete,
	onCopy,
	onJump,
	onRetry,
	onInfo,
}: {
	message: ChatDemoMessageItem;
	recipients: readonly MemberId[];
	entering?: boolean;
	onEntranceEnd: () => void;
	replyMessage?: ChatDemoMessageItem;
	grouped?: boolean;
	groupEnd?: boolean;
	pinned?: boolean;
	highlighted?: boolean;
	replyLifted?: boolean;
	domId: string;
	onReply: (id: number, source: HTMLDivElement, firstInGroup: boolean, expanded: boolean) => void;
	onReact: (id: number, emoji: string) => void;
	onPin: (id: number) => void;
	onDelete: (id: number, trigger: HTMLElement | null) => void;
	onCopy: (text: string) => void;
	onJump: (id: number) => void;
	onRetry: (id: number) => void;
	onInfo: (id: number, trigger: HTMLElement | null) => void;
} = $props();

let expanded = $state(false);
let bubbleRef = $state<HTMLDivElement | null>(null);
let moreTriggerRef = $state<HTMLButtonElement | null>(null);

const initialReactions = new Set(
	untrack(() => message.reactions.map((reaction) => reaction.emoji))
);

let delivery = $derived(getMessageDelivery(message, recipients));
let own = $derived(message.author === "you");
let member = $derived(CHAT_MEMBERS[message.author]);
let deletionReason = $derived(getMessageDeletionReason(message));

function handleReplyClick() {
	if (!bubbleRef) return;
	onReply(message.id, bubbleRef, !grouped, expanded);
}
</script>

<ChatMessage
	id={domId}
	tabindex={-1}
	aria-label={`${member.name}, ${message.dateLabel} at ${message.time}`}
	side={own ? "outgoing" : "incoming"}
	author={member.name}
	{grouped}
	lifted={replyLifted}
	bubble={!message.deletedReason}
	bind:bubbleRef
	animateEntrance={entering}
	onAnimationComplete={entering ? onEntranceEnd : undefined}
	{highlighted}
>
	{#snippet avatar()}
		<ChatMemberAvatar member={message.author} />
	{/snippet}

	{#snippet actions()}
		<ChatMessageActionToolbar
			bind:menuTriggerRef={moreTriggerRef}
			side={own ? "outgoing" : "incoming"}
			toolbarLabel="Message actions"
			onReply={handleReplyClick}
			replyLabel={`Reply to ${member.name}`}
			replyTooltip="Reply"
			moreLabel={`More actions for ${member.name}'s message`}
			moreTooltip="More actions"
		>
			{#snippet reactionPicker(toolbarRef)}
				<ChatReactionPicker
					inToolbar
					options={CHAT_EMOJI}
					selectedEmojis={message.reactions
						.filter((reaction) => reaction.members.includes("you"))
						.map((reaction) => reaction.emoji)}
					triggerLabel="React to message"
					triggerTooltip="React"
					popupLabel="Choose a reaction"
					popupAlign={own ? "start" : "end"}
					popupAnchor={toolbarRef}
					onSelect={(emoji) => onReact(message.id, emoji)}
				/>
			{/snippet}

			{#snippet menuChildren()}
				<MenuItem onclick={() => onCopy(message.text)}>
					<Copy aria-hidden="true" /> Copy text
				</MenuItem>
				<MenuItem onclick={() => onPin(message.id)}>
					<Pin aria-hidden="true" /> {pinned ? "Unpin message" : "Pin message"}
				</MenuItem>
				{#if own}
					<MenuItem onclick={() => onInfo(message.id, moreTriggerRef)}>
						<Info aria-hidden="true" /> Message info
					</MenuItem>
				{/if}
				{#if deletionReason}
					<MenuSeparator />
					<MenuItem variant="destructive" onclick={() => onDelete(message.id, moreTriggerRef)}>
						<Trash2 aria-hidden="true" /> Delete message
					</MenuItem>
				{/if}
			{/snippet}
		</ChatMessageActionToolbar>
	{/snippet}

	{#snippet reactions()}
		{#if message.reactions.length > 0 && !message.deletedReason}
			{#each message.reactions as reaction (reaction.emoji)}
				{@const selected = reaction.members.includes("you")}
				<ChatReactionChip
					animateEntrance={!initialReactions.has(reaction.emoji)}
					emoji={reaction.emoji}
					count={reaction.members.length}
					reactorLabel={`${reaction.members.length} ${reaction.members.length === 1 ? "reaction" : "reactions"}`}
					popupAlign={own ? "end" : "start"}
					{selected}
					label={`${selected ? "Remove" : "Add"} ${reaction.emoji} reaction, ${reaction.members.length} ${reaction.members.length === 1 ? "person" : "people"}`}
					onClick={() => onReact(message.id, reaction.emoji)}
				>
					{#snippet reactorContent()}
						<ul
							aria-label="People who reacted"
							class="flex max-h-48 flex-col overflow-y-auto overscroll-contain"
						>
							{#each reaction.members as reactorId (reactorId)}
								<li class="flex items-center gap-2 px-1.5 py-1 text-xs leading-5">
									<ChatMemberAvatar member={reactorId} class="size-5 text-[.5625rem]" />
									<span class="min-w-0 flex-1 truncate">
										{CHAT_MEMBERS[reactorId].name}
									</span>
									{#if reactorId === "you"}
										<Badge variant="secondary">You</Badge>
									{/if}
								</li>
							{/each}
						</ul>
					{/snippet}
				</ChatReactionChip>
			{/each}
		{/if}
	{/snippet}

	{#snippet footer()}
		{#if groupEnd || message.delivery}
			{#if pinned && !message.deletedReason}
				<Pin class="size-2.5" aria-label="Pinned" />
			{/if}
			<time>{message.time}</time>
			{#if own && !message.deletedReason}
				<ChatDeliveryIndicator status={delivery} label={DELIVERY_LABELS[delivery]} />
				{#if message.delivery === "failed"}
					<Button variant="ghost" size="xs" onclick={() => onRetry(message.id)}>
						Retry
					</Button>
				{/if}
			{/if}
		{/if}
	{/snippet}

	{#if message.deletedReason}
		<div class="flex items-center gap-1 px-1 py-2 text-muted-foreground text-xs">
			<Trash2 class="size-3 opacity-80" aria-hidden="true" />
			{getMessagePreview(message)}
		</div>
	{:else}
		<ChatDemoMessageBody {message} {replyMessage} {onJump} bind:open={expanded} />
	{/if}
</ChatMessage>
