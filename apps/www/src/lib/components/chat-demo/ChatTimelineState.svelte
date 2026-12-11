<script lang="ts">
import { Ban, CircleAlert, Lock, LogOut, MessageCircle, UserX } from "@lucide/svelte";
import { Button, ChatEmptyState, ChatLoadingState } from "coss-svelte";
import type { ChatScenario } from "./chat-demo-state.js";

let {
	scenario,
	onRecover,
	memberCount,
	joined,
	onJoin,
}: {
	scenario: ChatScenario;
	onRecover: () => void;
	memberCount: number;
	joined: boolean;
	onJoin: () => void;
} = $props();

const emptyMeta = $derived.by(() => {
	switch (scenario) {
		case "empty":
			return {
				title: joined ? "A little hello goes a long way" : "Join the event chat",
				description: joined
					? "Start the conversation. Everyone in the group can join in."
					: "Talk with the host and other guests who are going. Only people who join can read or send messages.",
				kind: "empty" as const,
			};
		case "error":
			return {
				title: "Couldn’t load the conversation",
				description: "Your draft is safe. Try loading the messages again.",
				kind: "error" as const,
			};
		case "access-lost":
			return {
				title: "This conversation is no longer available",
				description: "You no longer have access. Contact the group admin if this seems wrong.",
				kind: "access-lost" as const,
			};
		case "removed":
			return {
				title: "You were removed from this chat",
				description:
					"A host removed you. You can rejoin through your ticket invitation. Your ticket for the event is still valid.",
				kind: "removed" as const,
			};
		case "banned":
			return {
				title: "You were banned from this chat",
				description:
					"You can’t rejoin unless a host lifts the ban. Your ticket for the event is still valid.",
				kind: "banned" as const,
			};
		case "left":
			return {
				title: "You left this chat",
				description:
					"You’ll no longer receive messages from this group. Your ticket for the event is still valid.",
				kind: "left" as const,
			};
		default:
			return null;
	}
});
</script>

{#if scenario === "loading"}
	<ChatLoadingState label="Loading conversation">
		<Button variant="outline" size="sm" onclick={onRecover}>
			Finish loading preview
		</Button>
	</ChatLoadingState>
{:else if emptyMeta}
	<ChatEmptyState title={emptyMeta.title} description={emptyMeta.description}>
		{#snippet icon()}
			{#if emptyMeta.kind === "empty"}
				<MessageCircle aria-hidden="true" />
			{:else if emptyMeta.kind === "error"}
				<CircleAlert aria-hidden="true" />
			{:else if emptyMeta.kind === "access-lost"}
				<Lock aria-hidden="true" />
			{:else if emptyMeta.kind === "removed"}
				<UserX aria-hidden="true" />
			{:else if emptyMeta.kind === "banned"}
				<Ban aria-hidden="true" />
			{:else}
				<LogOut aria-hidden="true" />
			{/if}
		{/snippet}

		{#if scenario === "empty" && !joined}
			<div class="flex flex-col items-center gap-2">
				<Button onclick={onJoin}>Join chat</Button>
				<p class="text-muted-foreground text-xs">
					{memberCount} {memberCount === 1 ? "person is" : "people are"} already in the chat
				</p>
			</div>
		{:else if scenario === "error"}
			<Button variant="outline" size="sm" onclick={onRecover}>Try again</Button>
		{:else if scenario === "left" || scenario === "removed"}
			<Button onclick={onRecover}>Rejoin chat</Button>
		{/if}
	</ChatEmptyState>
{/if}
