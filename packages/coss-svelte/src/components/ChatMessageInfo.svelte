<script lang="ts">
import type { Snippet } from "svelte";
import type { ChatMessageInfoGroup } from "../chat-utils.js";
import { cn } from "../utils.js";
import ChatMemberSection from "./ChatMemberSection.svelte";
import ChatMessageFooter from "./ChatMessageFooter.svelte";

type Props = {
	message: Snippet;
	metadata: Snippet;
	groups: readonly ChatMessageInfoGroup[];
	class?: string;
};

let { message, metadata, groups, class: className = "" }: Props = $props();
</script>

<div data-slot="chat-message-info" class={cn("cn-chat-message-info", className)}>
	<div class="cn-chat-message-info-preview">
		<div class="cn-chat-message-info-bubble">
			{@render message()}
		</div>
		<ChatMessageFooter>
			{@render metadata()}
		</ChatMessageFooter>
	</div>
	<div class="cn-chat-message-info-groups">
		{#each groups as group (group.id)}
			<ChatMemberSection label={group.label} members={group.members}>
				{#snippet heading()}
					{@render group.icon?.()}
					{group.label}
				{/snippet}
			</ChatMemberSection>
		{/each}
	</div>
</div>
