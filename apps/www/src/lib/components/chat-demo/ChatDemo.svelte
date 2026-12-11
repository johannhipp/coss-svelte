<script lang="ts">
import { ChevronRight, Lock, LogOut, Pin, X } from "@lucide/svelte";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogPopup,
	AlertDialogTitle,
	Button,
	ChatConversation,
	ChatDatePill,
	ChatStatusBar,
	ChatTypingIndicator,
	ChatUnreadDivider,
	type ComposerValue,
	cn,
	createChatScroll,
	Drawer,
	DrawerClose,
	DrawerDescription,
	DrawerFooter,
	DrawerHeader,
	DrawerPanel,
	DrawerPopup,
	DrawerTitle,
	getComposerText,
	TooltipProvider,
} from "coss-svelte";
import type { Snippet } from "svelte";
import ChatDemoComposer from "./ChatDemoComposer.svelte";
import ChatDemoDetails from "./ChatDemoDetails.svelte";
import ChatDemoMessage from "./ChatDemoMessage.svelte";
import ChatDemoMessageInfo from "./ChatDemoMessageInfo.svelte";
import ChatDemoReplyFocus, { type ChatReplyFocusTarget } from "./ChatDemoReplyFocus.svelte";
import ChatTimelineState from "./ChatTimelineState.svelte";
import { getMessageReceipts } from "./chat-demo-receipts.js";
import {
	CHAT_MEMBERS,
	type ChatDemoMessageItem,
	type ChatScenario,
	deleteChatMessage,
	focusAtEnd,
	getMessageDeletionReason,
	getMessagePreview,
	getScenarioMessages,
	getTypingLabel,
	groupMessagesByDate,
	INITIAL_CHAT_MESSAGES,
	type MemberId,
	OTHER_MEMBERS,
	toggleReaction,
} from "./chat-demo-state.js";

const demoId = $props.id();

const DEMO_REPLIES = [
	"Thanks for sharing! I’ll take a look ✨",
	"Love that. Let’s pick it up in the walkthrough.",
	"Noted — I’ll bring this back to the group.",
];

const COMPOSER_DISABLED_SCENARIOS: ReadonlySet<ChatScenario> = new Set([
	"loading",
	"error",
	"offline",
	"reconnecting",
	"access-lost",
	"removed",
	"banned",
	"left",
]);

const TIMELINE_EMPTY_STATE_SCENARIOS: ReadonlySet<ChatScenario> = new Set([
	"empty",
	"error",
	"access-lost",
	"removed",
	"banned",
	"left",
]);

let {
	open = $bindable(false),
	scenario = $bindable<ChatScenario>("conversation"),
	renderTriggers,
}: {
	open?: boolean;
	scenario?: ChatScenario;
	renderTriggers?: Snippet<[(next: ChatScenario) => void]>;
} = $props();

let position = $state<"bottom" | "right">("right");
let infoOpen = $state(false);
let membersOpen = $state(false);
let infoMessageId = $state<number | null>(null);
let deleteMessageId = $state<number | null>(null);
let deleteOpen = $state(false);
let joinedChat = $state(false);
let unreadCount = $state(0);
let unreadFrom = $state<number | null>(null);
let messages = $state<ChatDemoMessageItem[]>([...INITIAL_CHAT_MESSAGES]);
let enteringMessageIds = $state<number[]>([]);
let draftValue = $state<ComposerValue>([]);
let replyTo = $state<number | null>(null);
let replyFocus = $state<ChatReplyFocusTarget | null>(null);
let replyActive = $state(false);
let replyDismissReason = $state<"cancel" | "send">("cancel");
let pinnedId = $state<number | null>(null);
let typingMembers = $state<MemberId[]>([]);
let mutedMembers = $state<MemberId[]>([]);
let members = $state<MemberId[]>([...OTHER_MEMBERS, "you"]);
let bannedMembers = $state<MemberId[]>([]);
let notice = $state("");
let highlightedId = $state<number | null>(null);

let composerRef = $state<HTMLElement | null>(null);
let infoReturnFocusEl = $state<HTMLElement | null>(null);
let deleteReturnFocusEl = $state<HTMLElement | null>(null);
let focusComposerAfterRestore = false;

let nextId = 30;
let replyIndex = 0;
let retryTimer: ReturnType<typeof setTimeout> | undefined;
let reconnectTimer: ReturnType<typeof setTimeout> | undefined;
let replyTimer: ReturnType<typeof setTimeout> | undefined;
let noticeTimer: ReturnType<typeof setTimeout> | undefined;
let highlightTimer: ReturnType<typeof setTimeout> | undefined;
let cancelJump: (() => void) | undefined;

let messagesById = $derived(new Map(messages.map((message) => [message.id, message])));
let dateGroups = $derived(groupMessagesByDate(messages));
let infoMessage = $derived(infoMessageId === null ? undefined : messagesById.get(infoMessageId));
let replyMessage = $derived(replyTo === null ? undefined : messagesById.get(replyTo));
let focusMessage = $derived(replyFocus ? messagesById.get(replyFocus.messageId) : undefined);
let pinnedMessage = $derived(pinnedId === null ? undefined : messagesById.get(pinnedId));
let activeOtherMembers = $derived(members.filter((member) => member !== "you"));
let composerDisabled = $derived(COMPOSER_DISABLED_SCENARIOS.has(scenario));
let draftText = $derived(getComposerText(draftValue));

const scroll = createChatScroll({
	active: () => open,
	paused: () => infoOpen || membersOpen || deleteOpen || replyFocus !== null,
	itemCount: () => messages.length,
	layoutKey: () => `${typingMembers.length}-${scenario}`,
	onReachEnd: () => {
		unreadCount = 0;
	},
});

$effect(() => {
	if (typeof window === "undefined") return;
	const mq = window.matchMedia("(min-width: 768px)");
	const sync = () => {
		position = mq.matches ? "right" : "bottom";
	};
	sync();
	mq.addEventListener("change", sync);
	return () => mq.removeEventListener("change", sync);
});

$effect(() => {
	if (open && scenario === "empty" && joinedChat) {
		focusAtEnd(composerRef);
	}
	if (open && scenario === "conversation" && focusComposerAfterRestore) {
		focusComposerAfterRestore = false;
		focusAtEnd(composerRef);
	}
});

let prevOpen = false;
$effect(() => {
	if (prevOpen && !open) {
		cancelJump?.();
		highlightedId = null;
		infoOpen = false;
		membersOpen = false;
		replyTo = null;
		replyActive = false;
		replyFocus = null;
		enteringMessageIds = [];
	}
	prevOpen = open;
});

$effect(() => {
	return () => {
		clearTimeout(replyTimer);
		clearTimeout(retryTimer);
		clearTimeout(reconnectTimer);
		clearTimeout(noticeTimer);
		clearTimeout(highlightTimer);
		cancelJump?.();
	};
});

function announce(text: string) {
	notice = text;
	clearTimeout(noticeTimer);
	noticeTimer = setTimeout(() => {
		notice = "";
	}, 3000);
}

export function selectScenario(next: ChatScenario) {
	clearTimeout(replyTimer);
	clearTimeout(retryTimer);
	clearTimeout(reconnectTimer);
	clearTimeout(noticeTimer);
	clearTimeout(highlightTimer);
	cancelJump?.();
	infoOpen = false;
	membersOpen = false;
	infoMessageId = null;
	deleteOpen = false;
	deleteMessageId = null;
	scenario = next;
	joinedChat = false;
	messages = getScenarioMessages(next);
	enteringMessageIds = [];
	typingMembers =
		next === "typing"
			? activeOtherMembers.filter((member) => member === "maya")
			: next === "typing-multiple"
				? [...activeOtherMembers]
				: [];
	replyTo = null;
	replyActive = false;
	replyFocus = null;
	highlightedId = null;
	notice = "";
	pinnedId = next === "pinned" ? 5 : null;
	nextId = 30;
	unreadCount = next === "unread" ? 3 : 0;
	unreadFrom = next === "unread" ? 5 : null;
	scroll.resetScroll(next !== "unread");
	open = true;
}

function retryMessage(messageId: number) {
	messages = messages.map((message) =>
		message.id === messageId ? { ...message, delivery: "sending" } : message
	);
	clearTimeout(retryTimer);
	retryTimer = setTimeout(() => {
		messages = messages.map((message) =>
			message.id === messageId
				? { ...message, delivery: "delivered", receipts: undefined }
				: message
		);
		announce("Message delivered");
	}, 1200);
}

function sendMessage() {
	const text = draftText.trim();
	if (!text || composerDisabled) return;
	if (scenario === "empty" || scenario === "typing" || scenario === "typing-multiple") {
		scenario = "conversation";
	}
	const time = new Intl.DateTimeFormat("en", {
		hour: "2-digit",
		minute: "2-digit",
		hourCycle: "h23",
	}).format(new Date());
	const outgoing: ChatDemoMessageItem = {
		id: nextId++,
		author: "you",
		text,
		dateLabel: "Today",
		time,
		replyTo: replyTo ?? undefined,
		reactions: [],
		delivery: "delivered",
	};
	scroll.atBottom = true;
	enteringMessageIds = [...enteringMessageIds, outgoing.id];
	messages = [...messages, outgoing];
	draftValue = [];
	replyDismissReason = "send";
	replyActive = false;
	replyTo = null;
	typingMembers = ["maya"];
	clearTimeout(replyTimer);
	replyTimer = setTimeout(() => {
		const response: ChatDemoMessageItem = {
			id: nextId++,
			author: "maya",
			text: DEMO_REPLIES[replyIndex++ % DEMO_REPLIES.length] ?? "Thanks for sharing!",
			dateLabel: "Today",
			time,
			reactions: [],
		};
		if (!scroll.atBottom) {
			unreadCount += 1;
			unreadFrom ??= response.id;
		}
		if (scroll.viewportRef && scroll.atBottom) {
			enteringMessageIds = [...enteringMessageIds, response.id];
		}
		messages = [
			...messages.map((item) =>
				item.author === "you" && item.delivery !== "failed" && item.delivery !== "sending"
					? { ...item, delivery: "read" as const, receipts: undefined }
					: item
			),
			response,
		];
		typingMembers = [];
	}, 1800);
}

function handleReply(
	messageId: number,
	source: HTMLDivElement,
	firstInGroup: boolean,
	expanded: boolean
) {
	cancelJump?.();
	highlightedId = null;
	scroll.atBottom = false;
	replyDismissReason = "cancel";
	replyFocus = {
		messageId,
		source,
		width: source.getBoundingClientRect().width,
		firstInGroup,
		expanded,
	};
	replyActive = true;
	replyTo = messageId;
	focusAtEnd(composerRef);
}

function cancelReply() {
	replyDismissReason = "cancel";
	replyActive = false;
	replyTo = null;
}

function handleReact(messageId: number, emoji: string) {
	messages = messages.map((message) =>
		message.id === messageId
			? { ...message, reactions: toggleReaction(message.reactions, emoji) }
			: message
	);
}

function requestDelete(messageId: number, trigger: HTMLElement | null) {
	const target = messagesById.get(messageId);
	if (!target || !getMessageDeletionReason(target)) return;
	deleteReturnFocusEl = trigger;
	deleteMessageId = messageId;
	deleteOpen = true;
}

function confirmDelete() {
	if (deleteMessageId === null) return;
	const target = messagesById.get(deleteMessageId);
	if (!target || !getMessageDeletionReason(target)) return;
	const updated = deleteChatMessage(target);
	messages = messages.map((item) => (item.id === deleteMessageId ? updated : item));
	if (pinnedId === deleteMessageId) pinnedId = null;
	if (replyTo === deleteMessageId) cancelReply();
	deleteOpen = false;
	announce(getMessagePreview(updated));
}

async function handleCopy(text: string) {
	try {
		await navigator.clipboard.writeText(text);
		announce("Message copied");
	} catch {
		announce("Couldn’t copy. Select the message text to copy it.");
	}
}

function removeMember(member: MemberId) {
	members = members.filter((id) => id !== member);
	typingMembers = typingMembers.filter((id) => id !== member);
	const remaining = members.filter((id) => id !== "you");
	messages = messages.map((message) => ({
		...message,
		receipts: getMessageReceipts(message, remaining).filter((receipt) => receipt.member !== member),
	}));
}

function handlePin(messageId: number) {
	const wasPinned = pinnedId === messageId;
	pinnedId = wasPinned ? null : messageId;
	announce(wasPinned ? "Message unpinned" : "Message pinned");
}

function handleJump(messageId: number) {
	const target = document.getElementById(`${demoId}-message-${messageId}`);
	if (!target) return;
	scroll.atBottom = false;
	cancelJump?.();
	clearTimeout(highlightTimer);
	highlightedId = null;
	const timeline = scroll.viewportRef;
	const reveal = () => {
		cancelJump?.();
		highlightedId = messageId;
		highlightTimer = setTimeout(() => {
			highlightedId = null;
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
	const prefersReduced =
		typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	target.scrollIntoView({
		block: "center",
		behavior: prefersReduced ? "auto" : "smooth",
	});
	target.focus({ preventScroll: true });
}

function openMessageInfo(messageId: number, trigger: HTMLElement | null) {
	infoReturnFocusEl = trigger;
	scroll.atBottom = false;
	infoMessageId = messageId;
	infoOpen = true;
}

function handleReconnect() {
	scenario = "reconnecting";
	clearTimeout(reconnectTimer);
	reconnectTimer = setTimeout(() => {
		focusComposerAfterRestore = true;
		scenario = "conversation";
		announce("Connected");
	}, 1200);
}
</script>

<TooltipProvider delayDuration={300}>
	<Drawer bind:open>
		{@render renderTriggers?.(selectScenario)}

		<DrawerPopup
			{position}
			class={cn(
				"flex! flex-col!",
				position === "bottom"
					? "h-[92dvh] max-h-[92dvh] pb-[env(safe-area-inset-bottom,0px)]"
					: "sm:w-[min(calc(100vw-1.5rem),28rem)]"
			)}
			onEscapeKeydown={(event: KeyboardEvent) => {
				if (replyTo !== null || replyActive) {
					event.preventDefault();
					cancelReply();
				}
			}}
		>
			<DrawerHeader class="shrink-0">
				<div class="flex min-w-0 items-start justify-between gap-2">
					<div class="min-w-0 flex-1 overflow-hidden">
						<DrawerTitle>The studio</DrawerTitle>
						{#if scenario === "removed"}
							<DrawerDescription>You were removed from this chat</DrawerDescription>
						{:else if scenario === "banned"}
							<DrawerDescription>You were banned from this chat</DrawerDescription>
						{:else if scenario === "left"}
							<DrawerDescription>You left this chat</DrawerDescription>
						{:else}
							<DrawerDescription class="sr-only">
								Group conversation in The studio
							</DrawerDescription>
							<div class="mt-0.5">
								<ChatDemoDetails
									bind:open={membersOpen}
									onClosed={scroll.updatePosition}
									{position}
									activeMembers={members}
									{mutedMembers}
									{bannedMembers}
									onToggleMute={(member) => {
										mutedMembers = mutedMembers.includes(member)
											? mutedMembers.filter((id) => id !== member)
											: [...mutedMembers, member];
									}}
									onRemove={removeMember}
									onBan={(member) => {
										bannedMembers = [...bannedMembers, member];
										removeMember(member);
									}}
									onUnban={(member) => {
										bannedMembers = bannedMembers.filter((id) => id !== member);
										if (!members.includes(member)) {
											members = [...members, member];
										}
									}}
									canLeave={scenario !== "access-lost"}
									onLeave={() => {
										selectScenario("left");
										draftValue = [];
									}}
									conversationFocusEl={scroll.viewportRef}
								/>
							</div>
						{/if}
					</div>
					<DrawerClose
						aria-label="Close chat drawer"
						class="cn-button cn-button-ghost cn-button-icon-sm shrink-0"
					>
						<X aria-hidden="true" />
					</DrawerClose>
				</div>
			</DrawerHeader>

			{#if pinnedMessage && !pinnedMessage.deletedReason}
				<Button
					variant="ghost"
					class="h-auto shrink-0 justify-start gap-3 rounded-none border-border/60 border-x-0 border-y bg-muted/72 px-4 py-2.5 text-start"
					onclick={() => handleJump(pinnedMessage.id)}
					aria-label="Jump to pinned message"
				>
					<Pin aria-hidden="true" class="size-3.5 text-muted-foreground" />
					<span class="flex min-w-0 flex-1 flex-col gap-0.5">
						<span class="font-medium text-[.625rem] text-muted-foreground">
							Pinned message
						</span>
						<span class="truncate font-normal text-xs">{pinnedMessage.text}</span>
					</span>
					<ChevronRight aria-hidden="true" class="size-3 text-muted-foreground" />
				</Button>
			{/if}

			{#if scenario === "offline" || scenario === "reconnecting"}
				<ChatStatusBar
					title={scenario === "offline" ? "You’re offline" : "Reconnecting…"}
					description="Your draft is saved here. Sending will resume when connected."
				>
					{#snippet action()}
						<Button
							variant="outline"
							size="xs"
							loading={scenario === "reconnecting"}
							onclick={handleReconnect}
						>
							Reconnect
						</Button>
					{/snippet}
				</ChatStatusBar>
			{/if}

			<DrawerPanel class="relative flex min-h-0 flex-1 flex-col overflow-clip p-0 pt-0">
				<ChatConversation
					{scroll}
					label="Conversation messages"
					inactive={replyFocus !== null}
					jumpLabel={unreadCount
						? `${unreadCount} new ${unreadCount === 1 ? "message" : "messages"}`
						: "Jump to latest"}
					contentClassName={cn(
						TIMELINE_EMPTY_STATE_SCENARIOS.has(scenario) && "flex min-h-full flex-col",
						(scenario === "removed" || scenario === "banned" || scenario === "left") &&
							"justify-center"
					)}
				>
					{#snippet overlay()}
						{#if focusMessage && replyFocus}
							<ChatDemoReplyFocus
								target={replyFocus}
								message={focusMessage}
								replyMessage={messagesById.get(focusMessage.replyTo ?? -1)}
								dismissReason={replyDismissReason}
								active={replyActive}
								onCancel={cancelReply}
								onExitComplete={() => {
									replyFocus = null;
									if (replyDismissReason === "cancel") scroll.updatePosition();
								}}
							/>
						{/if}
					{/snippet}

					<ChatTimelineState
						{scenario}
						onRecover={() => {
							if (scenario === "left" || scenario === "removed") {
								focusComposerAfterRestore = true;
							}
							selectScenario("conversation");
						}}
						memberCount={activeOtherMembers.length}
						joined={joinedChat}
						onJoin={() => {
							joinedChat = true;
						}}
					/>

					<div>
						{#each dateGroups as group (group.entries[0]?.message.id ?? group.dateLabel)}
							<div class="not-first:mt-4 flex flex-col gap-4 first:pt-4">
								{#if group.dateLabel}
									<ChatDatePill>{group.dateLabel}</ChatDatePill>
								{/if}
								<div class="flex flex-col">
									{#each group.entries as entry, entryIndex (entry.message.id)}
										{@const previousMessage = messages[entry.index - 1]}
										{@const grouped =
											previousMessage?.author === entry.message.author &&
											previousMessage?.dateLabel === entry.message.dateLabel &&
											!entry.message.deletedReason &&
											!previousMessage?.deletedReason}
										{@const followsSeparator =
											entryIndex === 0 || entry.message.id === unreadFrom}
										{@const nextMessage = messages[entry.index + 1]}
										{@const groupEnd =
											nextMessage?.author !== entry.message.author ||
											nextMessage?.dateLabel !== entry.message.dateLabel ||
											Boolean(entry.message.deletedReason || nextMessage?.deletedReason)}

										{#if entry.message.id === unreadFrom}
											<ChatUnreadDivider class="first:mt-0">
												New messages
											</ChatUnreadDivider>
										{/if}

										<div
											class={cn(
												!followsSeparator &&
													(grouped
														? previousMessage?.delivery
															? "pt-3"
															: "pt-1"
														: "pt-5")
											)}
										>
											<ChatDemoMessage
												message={entry.message}
												recipients={activeOtherMembers}
												entering={enteringMessageIds.includes(entry.message.id)}
												onEntranceEnd={() => {
													enteringMessageIds = enteringMessageIds.filter(
														(id) => id !== entry.message.id
													);
												}}
												replyMessage={messagesById.get(entry.message.replyTo ?? -1)}
												{grouped}
												{groupEnd}
												pinned={pinnedId === entry.message.id}
												highlighted={highlightedId === entry.message.id}
												replyLifted={replyFocus?.messageId === entry.message.id}
												domId={`${demoId}-message-${entry.message.id}`}
												onReply={handleReply}
												onReact={handleReact}
												onPin={handlePin}
												onDelete={requestDelete}
												onCopy={handleCopy}
												onJump={handleJump}
												onRetry={retryMessage}
												onInfo={openMessageInfo}
											/>
										</div>
									{/each}
								</div>
							</div>
						{/each}
					</div>

					<ChatTypingIndicator
						visible={typingMembers.length > 0}
						label={getTypingLabel(typingMembers)}
						class="ps-9 pt-5"
					/>
				</ChatConversation>
			</DrawerPanel>

			{#if scenario === "empty" && !joinedChat}
				<DrawerFooter class="shrink-0 items-center text-muted-foreground text-xs sm:justify-center">
					<div class="flex flex-col gap-1.5">
						<span class="flex items-start gap-2">
							<Lock aria-hidden="true" class="mt-0.5 size-3.5 shrink-0" />
							Only members can see this chat and who’s in it.
						</span>
						<span class="flex items-start gap-2">
							<LogOut aria-hidden="true" class="mt-0.5 size-3.5 shrink-0" />
							Leave any time — your ticket stays valid.
						</span>
					</div>
				</DrawerFooter>
			{/if}

			{#if scenario !== "removed" && scenario !== "banned" && scenario !== "left" && scenario !== "error" && scenario !== "access-lost" && (scenario !== "empty" || joinedChat)}
				<ChatDemoComposer
					bind:value={draftValue}
					bind:inputRef={composerRef}
					replyAuthor={replyMessage ? CHAT_MEMBERS[replyMessage.author].name : undefined}
					mentionMembers={activeOtherMembers}
					onSend={sendMessage}
					{notice}
					disabled={composerDisabled}
				/>
			{/if}

			<ChatDemoMessageInfo
				message={infoMessage}
				recipients={activeOtherMembers}
				replyMessage={messagesById.get(infoMessage?.replyTo ?? -1)}
				{position}
				bind:open={infoOpen}
				onClosed={scroll.updatePosition}
				returnFocusEl={infoReturnFocusEl}
			/>

			<AlertDialog bind:open={deleteOpen}>
				<AlertDialogPopup
					onCloseAutoFocus={(event) => {
						const fallback =
							(deleteMessageId !== null
								? document.getElementById(`${demoId}-message-${deleteMessageId}`)
								: null) ?? scroll.viewportRef;
						const target = deleteReturnFocusEl?.isConnected
							? deleteReturnFocusEl
							: fallback;
						if (target) {
							event.preventDefault();
							target.focus();
						}
					}}
				>
					<AlertDialogHeader>
						<AlertDialogTitle>Delete this message?</AlertDialogTitle>
						<AlertDialogDescription>
							This message will be deleted for everyone. This can’t be undone.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel class="cn-button cn-button-ghost cn-button-md">
							Cancel
						</AlertDialogCancel>
						<AlertDialogAction
							class="cn-button cn-button-destructive cn-button-md"
							onclick={confirmDelete}
						>
							Delete message
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogPopup>
			</AlertDialog>
		</DrawerPopup>
	</Drawer>
</TooltipProvider>
