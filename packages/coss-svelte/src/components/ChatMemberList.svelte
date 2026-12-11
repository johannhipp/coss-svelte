<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import type { ChatMemberEntry } from "../chat-utils.js";
import { cn } from "../utils.js";

type Props = Omit<HTMLAttributes<HTMLUListElement>, "children" | "class"> & {
	ref?: HTMLUListElement | null;
	members: readonly ChatMemberEntry[];
	renderAvatar?: Snippet<[ChatMemberEntry]>;
	renderBadges?: Snippet<[ChatMemberEntry]>;
	renderAction?: Snippet<[ChatMemberEntry]>;
	class?: string;
};

let {
	ref = $bindable(null),
	members,
	renderAvatar,
	renderBadges,
	renderAction,
	class: className = "",
	...rest
}: Props = $props();
</script>

<ul
	bind:this={ref}
	{...rest}
	data-slot="chat-member-list"
	class={cn("cn-chat-member-list", className)}
>
	{#each members as member (member.id)}
		<li class="cn-chat-member-row">
			{#if member.avatar}
				{@render member.avatar()}
			{:else if renderAvatar}
				{@render renderAvatar(member)}
			{/if}
			<div class="cn-chat-member-meta">
				<span class={cn("cn-chat-member-name", member.dimmed && "cn-chat-member-dimmed")}>
					{member.name}
				</span>
				{#if member.badges}
					{@render member.badges()}
				{:else if renderBadges}
					{@render renderBadges(member)}
				{/if}
			</div>
			{#if member.action}
				{@render member.action()}
			{:else if renderAction}
				{@render renderAction(member)}
			{/if}
		</li>
	{/each}
</ul>
