<script lang="ts">
import { ArrowLeft, CheckCheck, Clock } from "@lucide/svelte";
import {
	ChatDeliveryIndicator,
	type ChatMemberEntry,
	ChatMessageBubble,
	ChatMessageInfo,
	cn,
	Drawer,
	DrawerClose,
	DrawerDescription,
	DrawerHeader,
	DrawerPanel,
	DrawerPopup,
	DrawerTitle,
} from "coss-svelte";
import ChatDemoMessageBody from "./ChatDemoMessageBody.svelte";
import ChatMemberAvatar from "./ChatMemberAvatar.svelte";
import { DELIVERY_LABELS, getMessageDelivery, groupMessageReceipts } from "./chat-demo-receipts.js";
import { CHAT_MEMBERS, type ChatDemoMessageItem, type MemberId } from "./chat-demo-state.js";

let {
	message,
	recipients,
	replyMessage,
	position = "right",
	open = $bindable(false),
	onClosed,
	returnFocusEl = null,
}: {
	message?: ChatDemoMessageItem;
	recipients: readonly MemberId[];
	replyMessage?: ChatDemoMessageItem;
	position?: "bottom" | "right";
	open?: boolean;
	onClosed?: () => void;
	returnFocusEl?: HTMLElement | null;
} = $props();

let currentMessage = $derived(message);
let backRef = $state<HTMLButtonElement | null>(null);
let wasOpen = false;

$effect(() => {
	if (wasOpen && !open) {
		onClosed?.();
	}
	wasOpen = open;
});

const RECEIPT_SECTIONS = [
	{ key: "read", label: "Read by" },
	{ key: "delivered", label: "Delivered to" },
	{ key: "pending", label: "Pending delivery" },
] as const;

let groups = $derived(
	message ? groupMessageReceipts(message, recipients) : { read: [], delivered: [], pending: [] }
);

let delivery = $derived(message ? getMessageDelivery(message, recipients) : "sent");

let infoGroups = $derived(
	RECEIPT_SECTIONS.filter(({ key }) => groups[key].length > 0).map(({ key, label }) => ({
		id: key,
		label,
		members: groups[key].map((receipt) => ({
			id: receipt.member,
			name: CHAT_MEMBERS[receipt.member].name,
			meta: receipt.readAt ?? receipt.deliveredAt ?? "Pending",
		})),
	}))
);

function isMemberKey(id: string): id is MemberId {
	return Object.hasOwn(CHAT_MEMBERS, id);
}

function handleOpenAutoFocus(event: Event) {
	event.preventDefault();
	backRef?.focus();
}

function handleCloseAutoFocus(event: Event) {
	if (!returnFocusEl?.isConnected) return;
	event.preventDefault();
	returnFocusEl.focus();
}
</script>

<Drawer bind:open>
	{#if currentMessage}
		<DrawerPopup
			{position}
			class={cn("flex! flex-col!", position === "bottom" && "max-h-[92dvh]")}
			onOpenAutoFocus={handleOpenAutoFocus}
			onCloseAutoFocus={handleCloseAutoFocus}
		>
			<DrawerHeader class="shrink-0">
				<div class="flex items-start gap-2">
					<DrawerClose
						bind:ref={backRef}
						aria-label="Back to conversation"
						class="cn-button cn-button-ghost cn-button-icon-sm"
					>
						<ArrowLeft aria-hidden="true" />
					</DrawerClose>
					<div class="flex min-w-0 flex-1 flex-col gap-1">
						<DrawerTitle>Message info</DrawerTitle>
						<DrawerDescription>The studio</DrawerDescription>
					</div>
				</div>
			</DrawerHeader>
			<DrawerPanel class="min-h-0 flex-1 overflow-y-auto">
				<ChatMessageInfo groups={infoGroups}>
					{#snippet message()}
						<ChatMessageBubble side="outgoing">
							<ChatDemoMessageBody message={currentMessage} {replyMessage} />
						</ChatMessageBubble>
					{/snippet}
					{#snippet metadata()}
						<time>{currentMessage.dateLabel}, {currentMessage.time}</time>
						<ChatDeliveryIndicator
							status={delivery}
							label={DELIVERY_LABELS[delivery]}
						/>
					{/snippet}
					{#snippet renderGroupIcon(group)}
						{#if group.id === "pending"}
							<Clock aria-hidden="true" class="size-3.5 text-muted-foreground" />
						{:else}
							<CheckCheck
								aria-hidden="true"
								class={cn(
									"size-3.5",
									group.id === "read"
										? "text-sky-600 dark:text-sky-400"
										: "text-muted-foreground"
								)}
							/>
						{/if}
					{/snippet}
					{#snippet renderMemberAvatar(member: ChatMemberEntry)}
						{#if isMemberKey(member.id)}
							<ChatMemberAvatar member={member.id} />
						{/if}
					{/snippet}
					{#snippet renderMemberAction(member: ChatMemberEntry)}
						<span class="text-muted-foreground text-xs tabular-nums">
							{member.meta ?? "Pending"}
						</span>
					{/snippet}
				</ChatMessageInfo>
			</DrawerPanel>
		</DrawerPopup>
	{/if}
</Drawer>
