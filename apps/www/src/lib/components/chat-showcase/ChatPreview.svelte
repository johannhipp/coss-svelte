<script lang="ts">
import { Phone, Plus } from "@lucide/svelte";
import {
	Badge,
	Button,
	ChatCollapsibleMessage,
	ChatConversation,
	ChatDeliveryIndicator,
	ChatMessage,
	ChatMessageActionToolbar,
	ChatMessageText,
	ChatReactionChip,
	ChatReactionPicker,
	ChatReplyPreview,
	ChatReplyReference,
	type ChatReplyTarget,
	ChatTypingIndicator,
	type ComposerValue,
	cn,
	createChatScroll,
	getComposerText,
	Tooltip,
	TooltipPopup,
	TooltipTrigger,
	toastManager,
} from "coss-svelte";
import { untrack } from "svelte";
import ChatDemoComposer from "../chat-demo/ChatDemoComposer.svelte";
import ChatMemberAvatar from "../chat-demo/ChatMemberAvatar.svelte";
import {
	CHAT_EMOJI,
	CHAT_MEMBERS,
	MENTION_HANDLES,
	type MemberId,
} from "../chat-demo/chat-demo-state.js";
import { ChatPreviewPlayback } from "./chat-playback.svelte.js";

const previewId = $props.id();

type DeliveryStatus = "sending" | "delivered" | "read";

type PreviewMessage = {
	id: number;
	author: MemberId;
	text: string;
	replyTo?: number;
	status?: DeliveryStatus;
	reactions: { emoji: string; members: MemberId[] }[];
};

const STATUS_LABELS: Record<DeliveryStatus, string> = {
	sending: "Sending",
	delivered: "Delivered",
	read: "Read",
};

const REPLIES = [
	"Love that. Adding it to the release notes.",
	"Good call, @Jordan will want to see this too.",
	"Perfect. Let’s keep the momentum going.",
];

const DIRECT_REPLIES = [
	"Sounds good. I’ll send you the latest version.",
	"Thanks for taking a look. Your feedback helps!",
	"Perfect. Let’s catch up this afternoon.",
];

const GROUP_MESSAGES: PreviewMessage[] = [
	{
		id: 1,
		author: "maya",
		text: "Pushed the new onboarding flow. Would love eyes on it before Friday.",
		reactions: [{ emoji: "🙏", members: ["jordan"] }],
	},
	{
		id: 2,
		author: "jordan",
		replyTo: 1,
		text: "Looks great, @Maya. The empty state is my favorite part.",
		reactions: [{ emoji: "❤️", members: ["maya", "alex"] }],
	},
	{
		id: 3,
		author: "you",
		text: "Same here. Let’s ship it 🚀",
		status: "read",
		reactions: [],
	},
];

const DIRECT_MESSAGES: PreviewMessage[] = [
	{
		id: 1,
		author: "maya",
		text: "Hey Sam, can you review the onboarding flow?",
		reactions: [],
	},
	{
		id: 2,
		author: "you",
		text: "Just tried it. The empty state looks great!",
		status: "read",
		reactions: [{ emoji: "❤️", members: ["maya"] }],
	},
	{
		id: 3,
		author: "maya",
		text: "Thanks! Shall we walk through the last details together?",
		reactions: [],
	},
];

let { direct = false }: { direct?: boolean } = $props();

const initialMessages = untrack(() => (direct ? DIRECT_MESSAGES : GROUP_MESSAGES));
let members = $derived<MemberId[]>(direct ? ["maya"] : ["maya", "jordan", "alex"]);

let draft = $state<ComposerValue>([]);
let messages = $state<PreviewMessage[]>(
	initialMessages.map((m) => ({
		...m,
		reactions: m.reactions.map((r) => ({ ...r, members: [...r.members] })),
	}))
);
let replyTo = $state<number | null>(null);
let replyFocus = $state<(ChatReplyTarget & { messageId: number; expanded: boolean }) | null>(null);
let replyActive = $state(false);
let dismissalReason = $state<"cancel" | "send">("cancel");
let expandedMessages = $state<Record<number, boolean>>({});
let typing = $state(false);
let highlighted = $state<number | null>(null);
let inputRef = $state<HTMLElement | null>(null);

const bubbleRefs = new Map<number, HTMLDivElement>();
let nextId = initialMessages.length + 1;
let replyIndex = 0;
let playbackMessageId: number | null = null;
const timers: ReturnType<typeof setTimeout>[] = [];
let highlightTimer: ReturnType<typeof setTimeout> | undefined;
let cancelJump: (() => void) | undefined;

function trackBubble(el: HTMLDivElement, messageId: number) {
	bubbleRefs.set(messageId, el);
	return () => {
		if (bubbleRefs.get(messageId) === el) {
			bubbleRefs.delete(messageId);
		}
	};
}

const scroll = createChatScroll({
	paused: () => replyFocus !== null,
	itemCount: () => messages.length,
	layoutKey: () => (typing ? "typing" : "idle"),
});

function setStatus(id: number, status: DeliveryStatus) {
	messages = messages.map((message) => (message.id === id ? { ...message, status } : message));
}

const playback = new ChatPreviewPlayback((step) => {
	if (step.type === "draft") {
		draft = [{ type: "text", text: step.text }];
	} else if (step.type === "send") {
		const id = nextId++;
		playbackMessageId = id;
		scroll.atBottom = true;
		messages = [
			...messages,
			{ id, author: "you", text: step.text, status: "sending", reactions: [] },
		];
		draft = [];
	} else if (step.type === "reply") {
		const id = nextId++;
		typing = false;
		messages = [...messages, { id, author: "maya", text: step.text, reactions: [] }];
	} else if (playbackMessageId !== null) {
		setStatus(playbackMessageId, step.type === "delivered" ? "delivered" : "read");
		if (step.type === "typing") typing = true;
	}
});

function stopPlayback() {
	if (!playback.stop()) return;
	draft = [];
	typing = false;
	if (playbackMessageId !== null) setStatus(playbackMessageId, "read");
}

$effect(() => {
	return () => {
		for (const timer of timers) clearTimeout(timer);
		cancelJump?.();
		clearTimeout(highlightTimer);
	};
});

function later(callback: () => void, delay: number) {
	timers.push(setTimeout(callback, delay));
}

function togglePreviewReaction(id: number, emoji: string) {
	messages = messages.map((message) => {
		if (message.id !== id) return message;
		const existing = message.reactions.find((reaction) => reaction.emoji === emoji);
		if (!existing) {
			return {
				...message,
				reactions: [...message.reactions, { emoji, members: ["you"] }],
			};
		}
		const updatedMembers: MemberId[] = existing.members.includes("you")
			? existing.members.filter((member) => member !== "you")
			: [...existing.members, "you"];
		return {
			...message,
			reactions: message.reactions
				.map((reaction) =>
					reaction.emoji === emoji ? { ...reaction, members: updatedMembers } : reaction
				)
				.filter((reaction) => reaction.members.length > 0),
		};
	});
}

function jumpTo(id: number) {
	const target = document.getElementById(`${previewId}-message-${id}`);
	if (!target) return;
	scroll.atBottom = false;
	cancelJump?.();
	clearTimeout(highlightTimer);
	highlighted = null;
	const timeline = scroll.viewportRef;
	const reveal = () => {
		cancelJump?.();
		highlighted = id;
		highlightTimer = setTimeout(() => {
			highlighted = null;
		}, 420);
	};
	const waitForScroll = () => {
		clearTimeout(highlightTimer);
		highlightTimer = setTimeout(reveal, 100);
	};
	timeline?.addEventListener("scroll", waitForScroll, { passive: true });
	cancelJump = () => {
		timeline?.removeEventListener("scroll", waitForScroll);
		clearTimeout(highlightTimer);
	};
	waitForScroll();
	const reduced =
		typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	target.scrollIntoView({
		behavior: reduced ? "auto" : "smooth",
		block: "center",
	});
	target.focus({ preventScroll: true });
}

function sendPreviewMessage() {
	const text = getComposerText(draft).trim();
	if (!text) return;
	const id = nextId++;
	scroll.atBottom = true;
	messages = [
		...messages,
		{
			id,
			author: "you",
			text,
			replyTo: replyTo ?? undefined,
			status: "sending",
			reactions: [],
		},
	];
	draft = [];
	dismissalReason = "send";
	replyActive = false;
	replyTo = null;
	later(() => setStatus(id, "delivered"), 700);
	later(() => {
		setStatus(id, "read");
		typing = true;
	}, 1400);
	later(() => {
		const pool = direct ? DIRECT_REPLIES : REPLIES;
		const reply = pool[replyIndex++ % pool.length] ?? "";
		typing = false;
		messages = [
			...messages,
			{ id: nextId++, author: "maya", text: reply, replyTo: id, reactions: [] },
		];
	}, 3200);
}

function cancelReply() {
	dismissalReason = "cancel";
	replyActive = false;
	replyTo = null;
}

function startReply(message: PreviewMessage, grouped: boolean) {
	const source = bubbleRefs.get(message.id);
	if (!source) return;
	cancelJump?.();
	highlighted = null;
	scroll.atBottom = false;
	dismissalReason = "cancel";
	replyFocus = {
		messageId: message.id,
		source,
		width: source.getBoundingClientRect().width,
		firstInGroup: !grouped,
		expanded: expandedMessages[message.id] ?? false,
	};
	replyActive = true;
	replyTo = message.id;
	if (inputRef) {
		inputRef.focus({ preventScroll: true });
		const selection = window.getSelection();
		selection?.selectAllChildren(inputRef);
		selection?.collapseToEnd();
	}
}

let activeReplyMessage = $derived(messages.find((message) => message.id === replyFocus?.messageId));
let activeComposeReply = $derived(
	replyTo !== null ? messages.find((message) => message.id === replyTo) : undefined
);

function getQuotedMessage(message: PreviewMessage): PreviewMessage | undefined {
	if (!message.replyTo) return undefined;
	return messages.find((item) => item.id === message.replyTo);
}

function hasInitialReaction(messageId: number, emoji: string): boolean {
	return Boolean(
		initialMessages
			.find((item) => item.id === messageId)
			?.reactions.some((item) => item.emoji === emoji)
	);
}
</script>

<section
	bind:this={playback.element}
	onfocusin={(event) => {
		if (event.target === inputRef) stopPlayback();
	}}
	aria-label={direct ? "Direct message preview" : "Live chat preview"}
	class="min-w-0"
>
	<div
		role="presentation"
		onkeydown={(event) => {
			if (event.key === "Escape" && !event.defaultPrevented && replyTo !== null) {
				event.preventDefault();
				cancelReply();
			}
		}}
		class="flex h-[36rem] min-w-0 flex-col overflow-hidden rounded-2xl border bg-popover shadow-lg/5"
	>
	<div class="flex shrink-0 items-center justify-between gap-4 border-border/60 border-b px-4 py-3.5">
		<div class="flex items-center gap-3">
			{#if direct}
				<div class="relative flex shrink-0">
					<ChatMemberAvatar member="maya" class="size-9" />
					<span
						aria-hidden="true"
						class="absolute end-0.5 bottom-0.5 size-2 rounded-full bg-emerald-500 outline-2 outline-popover"
					></span>
				</div>
			{/if}
			<div>
				<h2 class="font-medium text-sm">{direct ? "Maya Chen" : "Launch week"}</h2>
				<p class="mt-0.5 text-muted-foreground text-xs">
					{direct ? "Online" : "Maya, Jordan, Alex, and you"}
				</p>
			</div>
		</div>
		{#if direct}
			<Tooltip>
				<TooltipTrigger>
					{#snippet child({ props })}
						<Button
							{...props}
							variant="ghost"
							size="icon-lg"
							aria-label="Call Maya"
							onclick={() => {
								toastManager.add({
									title: "Voice call preview",
									description: "Calls aren’t connected in this demo.",
								});
							}}
						>
							<Phone aria-hidden="true" />
						</Button>
					{/snippet}
				</TooltipTrigger>
				<TooltipPopup>Call Maya</TooltipPopup>
			</Tooltip>
		{:else}
			<div class="flex -space-x-1.5">
				{#each members as member (member)}
					<ChatMemberAvatar member={member} class="size-6 ring-2 ring-popover" />
				{/each}
			</div>
		{/if}
	</div>

	<ChatConversation
		class="overflow-clip"
		{scroll}
		label="Preview messages"
		live={playback.active ? "off" : undefined}
		jumpLabel="Jump to latest"
		inactive={replyFocus !== null}
	>
		{#snippet overlay()}
			{#if replyFocus && activeReplyMessage}
				<ChatReplyPreview
					target={replyFocus}
					side={activeReplyMessage.author === "you" ? "outgoing" : "incoming"}
					author={CHAT_MEMBERS[activeReplyMessage.author].name}
					replyLabel={activeReplyMessage.author === "you"
						? "Reply to your message"
						: `Reply to ${CHAT_MEMBERS[activeReplyMessage.author].name}`}
					cancelLabel="Cancel reply"
					dismissReason={dismissalReason}
					active={replyActive}
					onCancel={cancelReply}
					onExitComplete={() => {
						replyFocus = null;
						if (dismissalReason === "cancel") scroll.updatePosition();
					}}
				>
					{#snippet avatar()}
						<ChatMemberAvatar member={activeReplyMessage.author} />
					{/snippet}
					{@const focusedQuoted = getQuotedMessage(activeReplyMessage)}
					{#if activeReplyMessage.replyTo}
						<ChatReplyReference
							author={focusedQuoted ? CHAT_MEMBERS[focusedQuoted.author].name : "Original message"}
							preview={focusedQuoted?.text ?? "Message unavailable"}
							disabled
						/>
					{/if}
					<ChatCollapsibleMessage
						open={replyFocus.expanded}
						text={activeReplyMessage.text}
						side={activeReplyMessage.author === "you" ? "outgoing" : "incoming"}
						showMoreLabel="Show more"
						showLessLabel="Show less"
					>
						{#snippet renderText(content)}
							<ChatMessageText text={content} mentions={MENTION_HANDLES} />
						{/snippet}
					</ChatCollapsibleMessage>
				</ChatReplyPreview>
			{/if}
		{/snippet}

		<div class="flex flex-col pt-4">
			{#each messages as message, index (message.id)}
				{@const own = message.author === "you"}
				{@const previous = messages[index - 1]}
				{@const grouped = previous?.author === message.author}
				{@const groupEnd = messages[index + 1]?.author !== message.author}
				{@const quoted = getQuotedMessage(message)}
				<div
					class={cn(
						index > 0 && (grouped ? (previous?.status ? "pt-3" : "pt-1") : "pt-5")
					)}
				>
					<ChatMessage
						id={`${previewId}-message-${message.id}`}
						tabindex={-1}
						aria-label={`${CHAT_MEMBERS[message.author].name}, at 10:42`}
						{grouped}
						side={own ? "outgoing" : "incoming"}
						author={CHAT_MEMBERS[message.author].name}
						animateEntrance={message.id > initialMessages.length}
						highlighted={highlighted === message.id}
						lifted={replyFocus?.messageId === message.id}
					>
						{#snippet avatar()}
							<ChatMemberAvatar member={message.author} />
						{/snippet}

						{#snippet actions()}
							<ChatMessageActionToolbar
								side={own ? "outgoing" : "incoming"}
								toolbarLabel="Message actions"
								onReply={() => startReply(message, grouped)}
								replyLabel={`Reply to ${CHAT_MEMBERS[message.author].name}`}
								replyTooltip="Reply"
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
										onSelect={(emoji) => togglePreviewReaction(message.id, emoji)}
									/>
								{/snippet}
							</ChatMessageActionToolbar>
						{/snippet}

						{#snippet reactions()}
							{#if message.reactions.length > 0}
								{#each message.reactions as reaction (reaction.emoji)}
									{@const selected = reaction.members.includes("you")}
									<ChatReactionChip
										animateEntrance={!hasInitialReaction(message.id, reaction.emoji)}
										emoji={reaction.emoji}
										count={reaction.members.length}
										{selected}
										label={`${selected ? "Remove" : "Add"} ${reaction.emoji} reaction, ${reaction.members.length} ${reaction.members.length === 1 ? "person" : "people"}`}
										reactorLabel={`${reaction.members.length} ${reaction.members.length === 1 ? "reaction" : "reactions"}`}
										popupAlign={own ? "end" : "start"}
										onClick={() => togglePreviewReaction(message.id, reaction.emoji)}
									>
										{#snippet reactorContent()}
											<ul
												aria-label="People who reacted"
												class="flex max-h-48 flex-col overflow-y-auto overscroll-contain"
											>
												{#each reaction.members as member (member)}
													<li class="flex items-center gap-2 px-1.5 py-1 text-xs leading-5">
														<ChatMemberAvatar member={member} class="size-5 text-[.5625rem]" />
														<span class="min-w-0 flex-1 truncate">
															{CHAT_MEMBERS[member].name}
														</span>
														{#if member === "you"}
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
							{#if groupEnd || message.status}
								<time>10:42</time>
								{#if message.status}
									<ChatDeliveryIndicator
										status={message.status}
										label={STATUS_LABELS[message.status]}
									/>
								{/if}
							{/if}
						{/snippet}

						<div class="contents" {@attach (node) => {
							const bubble = node.closest('[data-slot="chat-bubble"]');
							if (bubble instanceof HTMLDivElement) {
								return trackBubble(bubble, message.id);
							}
						}}>
							{#if message.replyTo}
								<ChatReplyReference
									author={quoted ? CHAT_MEMBERS[quoted.author].name : "Original message"}
									preview={quoted?.text ?? "Message unavailable"}
									disabled={!quoted}
									onclick={() => {
										if (message.replyTo) jumpTo(message.replyTo);
									}}
								/>
							{/if}
							<ChatCollapsibleMessage
								text={message.text}
								side={own ? "outgoing" : "incoming"}
								showMoreLabel="Show more"
								showLessLabel="Show less"
								open={expandedMessages[message.id] ?? false}
								onOpenChange={(nextOpen) => {
									expandedMessages = { ...expandedMessages, [message.id]: nextOpen };
								}}
							>
								{#snippet renderText(content)}
									<ChatMessageText text={content} mentions={MENTION_HANDLES} />
								{/snippet}
							</ChatCollapsibleMessage>
						</div>
					</ChatMessage>
				</div>
			{/each}
			<ChatTypingIndicator visible={typing} label="Maya is typing" class="pt-4" />
		</div>
	</ChatConversation>

	<ChatDemoComposer
		class="[&_[data-slot=composer]]:[--composer-min-rows:1]"
		showKeyboardHint={false}
		bind:value={draft}
		bind:inputRef
		mentionMembers={members}
		placeholder={direct ? "Message Maya…" : "Message the group…"}
		replyAuthor={activeComposeReply ? CHAT_MEMBERS[activeComposeReply.author].name : undefined}
		onSend={sendPreviewMessage}
	>
		{#snippet startAction()}
			<Tooltip>
				<TooltipTrigger>
					{#snippet child({ props })}
						<Button
							{...props}
							variant="ghost"
							size="icon"
							class="rounded-full"
							aria-label="Add attachment"
							onclick={() => {
								toastManager.add({
									title: "Attachment preview",
									description: "Attachments aren’t connected in this demo.",
								});
							}}
						>
							<Plus aria-hidden="true" />
						</Button>
					{/snippet}
				</TooltipTrigger>
				<TooltipPopup>Add attachment</TooltipPopup>
			</Tooltip>
		{/snippet}
	</ChatDemoComposer>
	</div>
</section>
