<script lang="ts">
import type { Snippet } from "svelte";
import { cn } from "../utils.js";
import ChatMessageAvatar from "./ChatMessageAvatar.svelte";
import ChatMessageContent from "./ChatMessageContent.svelte";
import ChatMessageHeader from "./ChatMessageHeader.svelte";
import ChatMessageLayout from "./ChatMessageLayout.svelte";
import Skeleton from "./Skeleton.svelte";

type Props = {
	label: string;
	children?: Snippet;
	class?: string;
};

let { label, children, class: className = "" }: Props = $props();

const loadingRows = [
	{ id: "first", side: "incoming" },
	{ id: "second", side: "outgoing" },
	{ id: "third", side: "incoming" },
	{ id: "fourth", side: "outgoing" },
] as const;
</script>

<div role="status" data-slot="chat-loading-state" class={cn("cn-chat-loading-state", className)}>
	<span class="cn-sr-only">{label}</span>
	{#each loadingRows as row (row.id)}
		<ChatMessageLayout align={row.side === "outgoing" ? "end" : "start"} aria-hidden="true">
			{#if row.side === "incoming"}
				<ChatMessageHeader>
					<Skeleton class="cn-chat-loading-author" />
				</ChatMessageHeader>
				<ChatMessageAvatar>
					<Skeleton class="cn-chat-loading-avatar" />
				</ChatMessageAvatar>
			{/if}
			<ChatMessageContent>
				<Skeleton
					class={cn(
						"cn-chat-loading-bubble",
						row.side === "incoming"
							? "cn-chat-loading-bubble-incoming"
							: "cn-chat-loading-bubble-outgoing"
					)}
				/>
				<Skeleton class="cn-chat-loading-meta" />
			</ChatMessageContent>
		</ChatMessageLayout>
	{/each}
	{@render children?.()}
</div>
