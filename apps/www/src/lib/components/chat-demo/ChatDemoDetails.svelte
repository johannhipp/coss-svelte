<script lang="ts">
import { ArrowLeft, Ban, Ellipsis, LogOut, Mic, MicOff, UserX } from "@lucide/svelte";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogPopup,
	AlertDialogTitle,
	Badge,
	Button,
	type ChatMemberEntry,
	ChatMemberSection,
	cn,
	Drawer,
	DrawerClose,
	DrawerDescription,
	DrawerFooter,
	DrawerHeader,
	DrawerPanel,
	DrawerPopup,
	DrawerTitle,
	DrawerTrigger,
	Menu,
	MenuItem,
	MenuPopup,
	MenuTrigger,
} from "coss-svelte";
import ChatMemberAvatar from "./ChatMemberAvatar.svelte";
import { CHAT_MEMBERS, type MemberId } from "./chat-demo-state.js";

let {
	open = $bindable(false),
	onClosed,
	position = "right",
	activeMembers,
	mutedMembers,
	bannedMembers,
	onToggleMute,
	onRemove,
	onBan,
	onUnban,
	canLeave = true,
	onLeave,
	conversationFocusEl = null,
}: {
	open?: boolean;
	onClosed?: () => void;
	position?: "bottom" | "right";
	activeMembers: readonly MemberId[];
	mutedMembers: readonly MemberId[];
	bannedMembers: readonly MemberId[];
	onToggleMute: (member: MemberId) => void;
	onRemove: (member: MemberId) => void;
	onBan: (member: MemberId) => void;
	onUnban: (member: MemberId) => void;
	canLeave?: boolean;
	onLeave: () => void;
	conversationFocusEl?: HTMLElement | null;
} = $props();

let triggerRef = $state<HTMLButtonElement | null>(null);
let backRef = $state<HTMLButtonElement | null>(null);
let pendingRemoval = $state<MemberId | null>(null);
let moderationAction = $state<"remove" | "ban">("remove");
let confirmOpen = $state(false);
let leaveConfirmOpen = $state(false);
let leaveRequested = false;
let wasOpen = false;

$effect(() => {
	if (wasOpen && !open) {
		onClosed?.();
	}
	wasOpen = open;
});

let memberNames = $derived(activeMembers.map((member) => CHAT_MEMBERS[member].name).join(", "));
let previewNames = $derived(
	activeMembers
		.slice(0, 3)
		.map((member) => CHAT_MEMBERS[member].name)
		.join(", ")
);

let currentEntries = $derived<ChatMemberEntry[]>(
	activeMembers.map((member) => ({
		id: member,
		name: CHAT_MEMBERS[member].name,
	}))
);

let bannedEntries = $derived<ChatMemberEntry[]>(
	bannedMembers.map((member) => ({
		id: member,
		name: CHAT_MEMBERS[member].name,
		dimmed: true,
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
	if (!triggerRef?.isConnected) return;
	event.preventDefault();
	triggerRef.focus();
}

function handleConfirmModeration() {
	if (!pendingRemoval) return;
	if (moderationAction === "ban") onBan(pendingRemoval);
	else onRemove(pendingRemoval);
	confirmOpen = false;
}

function handleLeaveConfirm() {
	leaveRequested = true;
	leaveConfirmOpen = false;
	open = false;
	onLeave();
	conversationFocusEl?.focus();
}
</script>

<Drawer bind:open>
	<DrawerTrigger
		bind:ref={triggerRef}
		class="block max-w-full truncate border-0! bg-transparent! p-0! min-h-0! shadow-none! text-start text-muted-foreground text-sm font-normal hover:bg-transparent! hover:text-foreground focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2"
		aria-label={`View group members: ${memberNames}`}
	>
		{previewNames}{activeMembers.length > 3 ? " and others" : ""}
	</DrawerTrigger>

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
					<DrawerTitle>Group members</DrawerTitle>
					<DrawerDescription>The studio · {activeMembers.length} members</DrawerDescription>
				</div>
			</div>
		</DrawerHeader>

		<DrawerPanel class="min-h-0 flex-1 overflow-y-auto">
			<div class="flex flex-col gap-7">
				<ChatMemberSection label="Current members" members={currentEntries}>
					{#snippet renderAvatar(entry)}
						{#if isMemberKey(entry.id)}
							<ChatMemberAvatar member={entry.id} />
						{/if}
					{/snippet}
					{#snippet renderBadges(entry)}
						{#if isMemberKey(entry.id)}
							{@const profile = CHAT_MEMBERS[entry.id]}
							{#if entry.id === "you"}
								<Badge variant="secondary">You</Badge>
							{/if}
							{#if profile.role === "host"}
								<Badge variant="default">Host</Badge>
							{:else if profile.role === "co-host"}
								<Badge variant="default">Co-host</Badge>
							{/if}
							{#if mutedMembers.includes(entry.id)}
								<Badge variant="destructive">
									<MicOff aria-hidden="true" class="size-3" /> Muted
								</Badge>
							{/if}
						{/if}
					{/snippet}
					{#snippet renderAction(entry)}
						{#if isMemberKey(entry.id) && CHAT_MEMBERS[entry.id].role === "guest"}
							{@const memberId = entry.id}
							<Menu>
								<MenuTrigger
									aria-label={`More actions for ${CHAT_MEMBERS[memberId].name}`}
									class="cn-button cn-button-ghost cn-button-icon-sm"
								>
									<Ellipsis class="size-4" aria-hidden="true" />
								</MenuTrigger>
								<MenuPopup align="end">
									<MenuItem onclick={() => onToggleMute(memberId)}>
										{#if mutedMembers.includes(memberId)}
											<Mic aria-hidden="true" /> Unmute
										{:else}
											<MicOff aria-hidden="true" /> Mute
										{/if}
									</MenuItem>
									<MenuItem
										variant="destructive"
										onclick={() => {
											pendingRemoval = memberId;
											moderationAction = "remove";
											confirmOpen = true;
										}}
									>
										<UserX aria-hidden="true" /> Remove from chat
									</MenuItem>
									<MenuItem
										variant="destructive"
										onclick={() => {
											pendingRemoval = memberId;
											moderationAction = "ban";
											confirmOpen = true;
										}}
									>
										<Ban aria-hidden="true" /> Ban from chat
									</MenuItem>
								</MenuPopup>
							</Menu>
						{/if}
					{/snippet}
				</ChatMemberSection>

				<ChatMemberSection label="Banned users" members={bannedEntries}>
					{#snippet heading()}
						Banned users
					{/snippet}
					{#snippet renderAvatar(entry)}
						{#if isMemberKey(entry.id)}
							<ChatMemberAvatar member={entry.id} />
						{/if}
					{/snippet}
					{#snippet renderAction(entry)}
						{#if isMemberKey(entry.id)}
							{@const bannedId = entry.id}
							<Button
								variant="outline"
								size="xs"
								aria-label={`Unban ${CHAT_MEMBERS[bannedId].name}`}
								onclick={() => onUnban(bannedId)}
							>
								Unban
							</Button>
						{/if}
					{/snippet}
				</ChatMemberSection>
			</div>
		</DrawerPanel>

		{#if canLeave}
			<DrawerFooter class="shrink-0">
				<Button
					variant="destructive-outline"
					size="sm"
					onclick={() => {
						leaveRequested = false;
						leaveConfirmOpen = true;
					}}
				>
					<LogOut aria-hidden="true" />
					Leave chat
				</Button>
			</DrawerFooter>
		{/if}

		<AlertDialog bind:open={leaveConfirmOpen}>
			<AlertDialogPopup
				onCloseAutoFocus={(event) => {
					if (leaveRequested && conversationFocusEl?.isConnected) {
						event.preventDefault();
						conversationFocusEl.focus();
					}
				}}
			>
				<AlertDialogHeader>
					<AlertDialogTitle>Leave this chat?</AlertDialogTitle>
					<AlertDialogDescription>
						You’ll stop receiving messages from this group. Your ticket for the event stays valid.
					</AlertDialogDescription>
				</AlertDialogHeader>
				<AlertDialogFooter>
					<AlertDialogCancel class="cn-button cn-button-ghost cn-button-md">
						Cancel
					</AlertDialogCancel>
					<AlertDialogAction
						class="cn-button cn-button-destructive cn-button-md"
						onclick={handleLeaveConfirm}
					>
						Leave chat
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogPopup>
		</AlertDialog>

		<AlertDialog bind:open={confirmOpen}>
			<AlertDialogPopup>
				<AlertDialogHeader>
					<AlertDialogTitle>
						{moderationAction === "ban" ? "Ban" : "Remove"}
						{pendingRemoval ? ` ${CHAT_MEMBERS[pendingRemoval].name}` : " member"} from the chat?
					</AlertDialogTitle>
					<AlertDialogDescription>
						{moderationAction === "ban"
							? "They won’t be able to rejoin until you lift the ban. Their ticket stays valid."
							: "They’ll leave the chat but can rejoin through their ticket invitation. Their ticket stays valid."}
					</AlertDialogDescription>
				</AlertDialogHeader>
				<AlertDialogFooter>
					<AlertDialogCancel class="cn-button cn-button-ghost cn-button-md">
						Cancel
					</AlertDialogCancel>
					<AlertDialogAction
						class="cn-button cn-button-destructive cn-button-md"
						onclick={handleConfirmModeration}
					>
						{moderationAction === "ban" ? "Ban from chat" : "Remove from chat"}
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogPopup>
		</AlertDialog>
	</DrawerPopup>
</Drawer>
