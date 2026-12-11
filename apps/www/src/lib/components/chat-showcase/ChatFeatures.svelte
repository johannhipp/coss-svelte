<script lang="ts">
import {
	Badge,
	Button,
	Card,
	CardPanel,
	ChatCollapsibleMessage,
	ChatConversation,
	ChatDatePill,
	ChatDeliveryIndicator,
	ChatMessage,
	ChatMessageActionToolbar,
	ChatMessageText,
	ChatReactionChip,
	ChatReactionPicker,
	ChatReplyReference,
	ChatUnreadDivider,
	type ComposerValue,
	cn,
	createChatScroll,
	Frame,
	FrameFooter,
	getComposerText,
} from "coss-svelte";
import ChatDemoComposer from "../chat-demo/ChatDemoComposer.svelte";
import ChatMemberAvatar from "../chat-demo/ChatMemberAvatar.svelte";
import {
	CHAT_EMOJI,
	CHAT_MEMBERS,
	MENTION_HANDLES,
	type MemberId,
} from "../chat-demo/chat-demo-state.js";

let replyHighlighted = $state(false);
let replyTargetEl = $state<HTMLElement | null>(null);
let replyHighlightTimer: ReturnType<typeof setTimeout> | undefined;

const INITIAL_REACTIONS: { emoji: string; members: MemberId[] }[] = [
	{ emoji: "🎉", members: ["maya", "jordan"] },
	{ emoji: "❤️", members: ["alex"] },
];
let tileReactions = $state<{ emoji: string; members: MemberId[] }[]>(
	INITIAL_REACTIONS.map((item) => ({ ...item, members: [...item.members] }))
);

let mentionDraft = $state<ComposerValue>([]);
let mentionSent = $state("Thanks @Alex, this is exactly it.");

type Delivery = "sending" | "sent" | "delivered" | "read" | "failed";
const DELIVERY_LABELS: Record<Delivery, string> = {
	sending: "Sending…",
	sent: "Sent",
	delivered: "Delivered",
	read: "Read",
	failed: "Not sent",
};
let failedDelivery = $state<Delivery>("failed");
const deliveryTimers: ReturnType<typeof setTimeout>[] = [];

const LONG_MESSAGE = [
	"Quick recap from today’s review.",
	"The onboarding flow tested well: most people finished it in under two minutes, and nobody got stuck on the workspace step. The empty states got a lot of love.",
	"Two things to follow up on. The invite screen still feels a little crowded on small phones, and a few people missed the “skip for now” link. I’ll pair with @Jordan on both tomorrow, then we can do one more pass before Friday.",
	"Please add your feedback to the shared review notes so we can keep the decisions together. We’ll check the updated screens on both desktop and mobile, then confirm the final copy with the team before the launch.",
].join("\n\n");

const TIMELINE: {
	date: string;
	unread?: boolean;
	messages: { id: number; author: MemberId; text: string }[];
}[] = [
	{
		date: "Monday",
		messages: [
			{ id: 1, author: "maya", text: "Kickoff notes are in the doc." },
			{ id: 2, author: "you", text: "Thanks, reading now." },
			{ id: 3, author: "jordan", text: "Added the open questions at the end." },
		],
	},
	{
		date: "Yesterday",
		messages: [
			{ id: 4, author: "alex", text: "Prototype link is ready." },
			{ id: 5, author: "you", text: "Looks good on mobile too." },
		],
	},
	{
		date: "Today",
		unread: true,
		messages: [
			{ id: 6, author: "maya", text: "Can we review it at 3?" },
			{ id: 7, author: "jordan", text: "Works for me." },
		],
	},
];

const timelineScroll = createChatScroll({ itemCount: () => 7 });

$effect(() => {
	return () => {
		clearTimeout(replyHighlightTimer);
		for (const timer of deliveryTimers) clearTimeout(timer);
	};
});

function handleReplyHighlight() {
	replyTargetEl?.focus({ preventScroll: true });
	replyHighlighted = true;
	clearTimeout(replyHighlightTimer);
	replyHighlightTimer = setTimeout(() => {
		replyHighlighted = false;
	}, 420);
}

function toggleTileReaction(emoji: string) {
	const existing = tileReactions.find((reaction) => reaction.emoji === emoji);
	if (!existing) {
		tileReactions = [...tileReactions, { emoji, members: ["you"] }];
		return;
	}
	const updatedMembers: MemberId[] = existing.members.includes("you")
		? existing.members.filter((member) => member !== "you")
		: [...existing.members, "you"];
	tileReactions = tileReactions
		.map((reaction) =>
			reaction.emoji === emoji ? { ...reaction, members: updatedMembers } : reaction
		)
		.filter((reaction) => reaction.members.length > 0);
}

function sendMentionDemo() {
	const text = getComposerText(mentionDraft).trim();
	if (!text) return;
	mentionSent = text;
	mentionDraft = [];
}

function retryFailedDelivery() {
	failedDelivery = "sending";
	deliveryTimers.push(
		setTimeout(() => {
			failedDelivery = "delivered";
		}, 900)
	);
	deliveryTimers.push(
		setTimeout(() => {
			failedDelivery = "read";
		}, 1800)
	);
}

const deliveryRows = $derived<{ id: string; text: string; status: Delivery }[]>([
	{ id: "read", text: "Draft is in the doc.", status: "read" },
	{ id: "delivered", text: "Comments welcome.", status: "delivered" },
	{ id: "retry", text: "Sharing it with the team now.", status: failedDelivery },
]);
</script>

<div class="grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
	<Frame class="flex flex-col">
		<Card class="flex-1">
			<CardPanel class="flex min-h-72 flex-col justify-center">
				<div class="flex flex-col gap-4">
					<ChatMessage
						bind:ref={replyTargetEl}
						side="incoming"
						author={CHAT_MEMBERS.maya.name}
						highlighted={replyHighlighted}
						tabindex={-1}
						aria-label="Maya Chen, original message"
					>
						{#snippet avatar()}
							<ChatMemberAvatar member="maya" />
						{/snippet}
						Can we move the launch to Thursday?
					</ChatMessage>
					<ChatMessage side="outgoing">
						<ChatReplyReference
							author={CHAT_MEMBERS.maya.name}
							preview="Can we move the launch to Thursday?"
							onclick={handleReplyHighlight}
						/>
						<ChatMessageText text="Thursday works. I’ll update the plan." />
					</ChatMessage>
				</div>
			</CardPanel>
		</Card>
		<FrameFooter class="flex-col items-start gap-1">
			<h3 class="font-medium text-sm">Replies</h3>
			<p class="mt-1 text-muted-foreground text-sm">
				Quote a message and jump back to it in one click.
			</p>
		</FrameFooter>
	</Frame>

	<Frame class="flex flex-col">
		<Card class="flex-1">
			<CardPanel class="flex min-h-72 flex-col justify-center">
				<ChatMessage side="incoming" author={CHAT_MEMBERS.jordan.name}>
					{#snippet avatar()}
						<ChatMemberAvatar member="jordan" />
					{/snippet}
					{#snippet actions()}
						<ChatMessageActionToolbar side="incoming" toolbarLabel="Message actions">
							{#snippet reactionPicker(toolbarRef)}
								<ChatReactionPicker
									inToolbar
									options={CHAT_EMOJI}
									selectedEmojis={tileReactions
										.filter((reaction) => reaction.members.includes("you"))
										.map((reaction) => reaction.emoji)}
									triggerLabel="Add reaction"
									triggerTooltip="React"
									popupLabel="Reactions"
									popupAnchor={toolbarRef}
									popupAlign="end"
									onSelect={toggleTileReaction}
								/>
							{/snippet}
						</ChatMessageActionToolbar>
					{/snippet}
					{#snippet reactions()}
						{#each tileReactions as reaction (reaction.emoji)}
							{@const selected = reaction.members.includes("you")}
							<ChatReactionChip
								animateEntrance={!INITIAL_REACTIONS.some((item) => item.emoji === reaction.emoji)}
								emoji={reaction.emoji}
								count={reaction.members.length}
								{selected}
								label={`${selected ? "Remove" : "Add"} ${reaction.emoji} reaction, ${reaction.members.length} ${reaction.members.length === 1 ? "person" : "people"}`}
								reactorLabel={`${reaction.members.length} ${reaction.members.length === 1 ? "reaction" : "reactions"}`}
								popupAlign="start"
								onClick={() => toggleTileReaction(reaction.emoji)}
							>
								{#snippet reactorContent()}
									<ul
										aria-label="People who reacted"
										class="flex max-h-48 flex-col overflow-y-auto overscroll-contain"
									>
										{#each reaction.members as member (member)}
											<li class="flex items-center gap-2 px-1.5 py-1 text-xs leading-5">
												<ChatMemberAvatar member={member} class="size-5 text-[.5625rem]" />
												<span class="min-w-0 flex-1 truncate">{CHAT_MEMBERS[member].name}</span>
												{#if member === "you"}
													<Badge variant="secondary">You</Badge>
												{/if}
											</li>
										{/each}
									</ul>
								{/snippet}
							</ChatReactionChip>
						{/each}
					{/snippet}
					We just crossed 10,000 signups 🚀
				</ChatMessage>
			</CardPanel>
		</Card>
		<FrameFooter class="flex-col items-start gap-1">
			<h3 class="font-medium text-sm">Reactions</h3>
			<p class="mt-1 text-muted-foreground text-sm">
				Hover to react. Hover or focus a chip to inspect who reacted.
			</p>
		</FrameFooter>
	</Frame>

	<Frame class="flex flex-col">
		<Card class="flex-1">
			<CardPanel class="flex min-h-72 flex-col justify-center">
				<div class="flex flex-col gap-4">
					<ChatMessage side="outgoing">
						<ChatCollapsibleMessage
							text={mentionSent}
							side="outgoing"
							showMoreLabel="Show more"
							showLessLabel="Show less"
						>
							{#snippet renderText(content)}
								<ChatMessageText text={content} mentions={MENTION_HANDLES} />
							{/snippet}
						</ChatCollapsibleMessage>
					</ChatMessage>
					<ChatDemoComposer
						class="px-0 pb-0"
						bind:value={mentionDraft}
						mentionMembers={["maya", "jordan", "alex"]}
						onSend={sendMentionDemo}
					/>
				</div>
			</CardPanel>
		</Card>
		<FrameFooter class="flex-col items-start gap-1">
			<h3 class="font-medium text-sm">Mentions</h3>
			<p class="mt-1 text-muted-foreground text-sm">
				Type @ for member suggestions or : for emoji, with full keyboard support.
			</p>
		</FrameFooter>
	</Frame>

	<Frame class="flex flex-col">
		<Card class="flex-1">
			<CardPanel class="flex min-h-72 flex-col justify-center">
				<div class="flex flex-col gap-3">
					{#each deliveryRows as row (row.id)}
						<ChatMessage side="outgoing" grouped={row.id !== "read"}>
							{#snippet footer()}
								<span class="inline-flex items-center gap-1.5">
									<ChatDeliveryIndicator
										status={row.status}
										label={DELIVERY_LABELS[row.status]}
									/>
									<span class={cn(row.status === "failed" && "text-destructive-foreground")}>
										{DELIVERY_LABELS[row.status]}
									</span>
									{#if row.status === "failed"}
										<Button
											class="-my-1"
											size="xs"
											variant="ghost"
											onclick={retryFailedDelivery}
										>
											Retry
										</Button>
									{/if}
								</span>
							{/snippet}
							{row.text}
						</ChatMessage>
					{/each}
				</div>
			</CardPanel>
		</Card>
		<FrameFooter class="flex-col items-start gap-1">
			<h3 class="font-medium text-sm">Delivery states</h3>
			<p class="mt-1 text-muted-foreground text-sm">
				Sending, delivered, read, and a live retry action when a send fails.
			</p>
		</FrameFooter>
	</Frame>

	<Frame class="flex flex-col">
		<Card class="flex-1">
			<CardPanel class="flex min-h-72 flex-col justify-center">
				<ChatMessage side="incoming" author={CHAT_MEMBERS.alex.name}>
					{#snippet avatar()}
						<ChatMemberAvatar member="alex" />
					{/snippet}
					<ChatCollapsibleMessage
						side="incoming"
						text={LONG_MESSAGE}
						showMoreLabel="Show more"
						showLessLabel="Show less"
					>
						{#snippet renderText(content)}
							<ChatMessageText text={content} mentions={MENTION_HANDLES} />
						{/snippet}
					</ChatCollapsibleMessage>
				</ChatMessage>
			</CardPanel>
		</Card>
		<FrameFooter class="flex-col items-start gap-1">
			<h3 class="font-medium text-sm">Long messages</h3>
			<p class="mt-1 text-muted-foreground text-sm">
				Long notes collapse cleanly while keeping paragraphs and mentions intact.
			</p>
		</FrameFooter>
	</Frame>

	<Frame class="flex flex-col">
		<Card class="flex-1 overflow-hidden">
			<CardPanel class="flex h-72 flex-col p-0!">
				<ChatConversation
					scroll={timelineScroll}
					label="Timeline example"
					jumpLabel="Jump to latest"
				>
					{#each TIMELINE as group (group.date)}
						<div class="not-first:mt-4 flex flex-col gap-4 first:pt-4">
							<ChatDatePill>{group.date}</ChatDatePill>
							{#if group.unread}
								<ChatUnreadDivider class="my-0">2 new messages</ChatUnreadDivider>
							{/if}
							<div class="flex flex-col gap-5">
								{#each group.messages as message (message.id)}
									<ChatMessage
										side={message.author === "you" ? "outgoing" : "incoming"}
										author={CHAT_MEMBERS[message.author].name}
									>
										{#snippet avatar()}
											<ChatMemberAvatar member={message.author} />
										{/snippet}
										{message.text}
									</ChatMessage>
								{/each}
							</div>
						</div>
					{/each}
				</ChatConversation>
			</CardPanel>
		</Card>
		<FrameFooter class="flex-col items-start gap-1">
			<h3 class="font-medium text-sm">Timeline</h3>
			<p class="mt-1 text-muted-foreground text-sm">
				Sticky date pills and an unread divider. Scroll up to jump back to latest.
			</p>
		</FrameFooter>
	</Frame>
</div>
