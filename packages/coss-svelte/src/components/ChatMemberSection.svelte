<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import type { ChatMemberEntry } from "../chat-utils.js";
import { cn } from "../utils.js";
import ChatMemberList from "./ChatMemberList.svelte";

type Props = Omit<HTMLAttributes<HTMLUListElement>, "children" | "class"> & {
	label: string;
	heading?: Snippet;
	members: readonly ChatMemberEntry[];
	renderAvatar?: Snippet<[ChatMemberEntry]>;
	renderBadges?: Snippet<[ChatMemberEntry]>;
	renderAction?: Snippet<[ChatMemberEntry]>;
	class?: string;
};

let {
	label,
	heading,
	members,
	renderAvatar,
	renderBadges,
	renderAction,
	class: className = "",
	...rest
}: Props = $props();
</script>

{#if members.length > 0}
	<section aria-label={label} data-slot="chat-member-section" class="cn-chat-member-section">
		{#if heading}
			<h3 class="cn-chat-member-section-heading">
				{@render heading()}
			</h3>
		{/if}
		<ChatMemberList
			{members}
			{renderAvatar}
			{renderBadges}
			{renderAction}
			class={className}
			{...rest}
		/>
	</section>
{/if}
