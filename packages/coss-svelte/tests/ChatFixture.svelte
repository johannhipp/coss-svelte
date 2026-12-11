<script lang="ts">
import { untrack } from "svelte";
import {
	Chat,
	ChatCollapsibleMessage,
	ChatConversation,
	ChatDatePill,
	ChatDeliveryIndicator,
	ChatEmptyState,
	ChatLoadingState,
	ChatMemberList,
	ChatMemberSection,
	ChatMessage,
	ChatMessageActionToolbar,
	ChatMessageInfo,
	ChatReactionChip,
	ChatReactionPicker,
	ChatReplyPreview,
	ChatReplyReference,
	type ChatReplyTarget,
	ChatStatusBar,
	ChatTypingIndicator,
	ChatUnreadDivider,
	createChatScroll,
} from "../src/index.js";

let {
	showEmpty = false,
	showLoading = false,
	typingVisible = true,
	collapsibleDefaultOpen = false,
}: {
	showEmpty?: boolean;
	showLoading?: boolean;
	typingVisible?: boolean;
	collapsibleDefaultOpen?: boolean;
} = $props();

let reactionSelected = $state(false);
let reactionCount = $state(1);
let lastPicked = $state("none");
let replyClickCount = $state(0);
let collapsibleOpen = $state(untrack(() => collapsibleDefaultOpen));
let replyTarget = $state<ChatReplyTarget | null>(null);
let replyActive = $state(false);
let dismissReason = $state<"cancel" | "send">("cancel");
let bubbleEl = $state<HTMLDivElement | null>(null);

const longText = [
	"First long paragraph explaining how the rollout works across teams and devices.",
	"Second long paragraph covering additional details, edge cases, and checklist steps.",
].join("\n\n");

const scroll = createChatScroll({ itemCount: () => 2 });

function toggleReaction() {
	reactionSelected = !reactionSelected;
	reactionCount = reactionSelected ? 2 : 1;
}

function startReply() {
	if (!bubbleEl) return;
	replyTarget = {
		source: bubbleEl,
		width: bubbleEl.getBoundingClientRect().width || 240,
		firstInGroup: true,
	};
	replyActive = true;
}

function cancelReply() {
	dismissReason = "cancel";
	replyActive = false;
}
</script>

<Chat aria-label="Fixture chat" class="h-96">
	<ChatStatusBar title="Connected" description="Synced" />
	<ChatConversation {scroll} label="Fixture timeline" inactive={Boolean(replyTarget)}>
		{#snippet overlay()}
			{#if replyTarget}
				<ChatReplyPreview
					target={replyTarget}
					side="incoming"
					author="Maya"
					replyLabel="Replying to Maya"
					cancelLabel="Cancel reply"
					active={replyActive}
					{dismissReason}
					onCancel={cancelReply}
					onExitComplete={() => {
						replyTarget = null;
					}}
				>
					<p>Replying content</p>
				</ChatReplyPreview>
			{/if}
		{/snippet}

		{#if showLoading}
			<ChatLoadingState label="Loading messages" />
		{:else if showEmpty}
			<ChatEmptyState title="No messages" description="Start talking" />
		{:else}
			<ChatDatePill>Today</ChatDatePill>
			<ChatMessage
				side="incoming"
				author="Maya"
				text="Hello @jordan check this"
				mentions={["jordan"]}
				bind:bubbleRef={bubbleEl}
				lifted={Boolean(replyTarget)}
			>
				{#snippet actions()}
					<ChatMessageActionToolbar
						side="incoming"
						toolbarLabel="Message actions"
						onReply={startReply}
						replyLabel="Reply to Maya"
						replyTooltip="Reply"
					>
						{#snippet reactionPicker(toolbarEl)}
							<ChatReactionPicker
								inToolbar
								options={[
									{ emoji: "👍", label: "Thumbs up" },
									{ emoji: "🎉", label: "Celebrate" },
								]}
								selectedEmojis={reactionSelected ? ["👍"] : []}
								triggerLabel="Add reaction"
								triggerTooltip="React"
								popupLabel="Reactions"
								popupAnchor={toolbarEl}
								onSelect={(emoji) => {
									lastPicked = emoji;
									toggleReaction();
								}}
							/>
						{/snippet}
					</ChatMessageActionToolbar>
				{/snippet}
				{#snippet reactions()}
					<ChatReactionChip
						emoji="👍"
						count={reactionCount}
						selected={reactionSelected}
						label={`React with 👍 (${reactionCount})`}
						reactorLabel="Reactors"
						onClick={toggleReaction}
					>
						{#snippet reactorContent()}
							<div>Maya</div>
						{/snippet}
					</ChatReactionChip>
				{/snippet}
				{#snippet footer()}
					<span>10:42</span>
				{/snippet}
			</ChatMessage>

			<ChatUnreadDivider>New</ChatUnreadDivider>

			<ChatMessage side="outgoing" grouped>
				<ChatReplyReference
					author="Maya"
					preview="Hello @jordan check this"
					onclick={() => (replyClickCount += 1)}
				/>
				<ChatCollapsibleMessage
					text={longText}
					maxPreviewLength={60}
					showMoreLabel="Show more"
					showLessLabel="Show less"
					side="outgoing"
					bind:open={collapsibleOpen}
				/>
				{#snippet footer()}
					<span>10:43</span>
					<ChatDeliveryIndicator status="read" label="Read by everyone" />
				{/snippet}
			</ChatMessage>

			<ChatTypingIndicator label="Jordan is typing…" visible={typingVisible} />
		{/if}
	</ChatConversation>
</Chat>

<ChatMemberSection label="Members" members={[{ id: "maya", name: "Maya Chen" }]}>
	{#snippet heading()}
		Active
	{/snippet}
</ChatMemberSection>
<ChatMemberList members={[{ id: "jordan", name: "Jordan Lee", dimmed: true }]} />

<ChatMessageInfo
	groups={[{ id: "read", label: "Read by", members: [{ id: "maya", name: "Maya Chen" }] }]}
>
	{#snippet message()}
		<div>Preview</div>
	{/snippet}
	{#snippet metadata()}
		<span>10:43</span>
	{/snippet}
</ChatMessageInfo>

<output data-testid="reaction-count">{reactionCount}</output>
<output data-testid="reaction-selected">{String(reactionSelected)}</output>
<output data-testid="last-picked">{lastPicked}</output>
<output data-testid="reply-clicks">{replyClickCount}</output>
<output data-testid="collapsible-open">{String(collapsibleOpen)}</output>
<output data-testid="reply-active">{String(Boolean(replyTarget))}</output>
