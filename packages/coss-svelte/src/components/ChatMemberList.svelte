<script lang="ts">
import type { HTMLAttributes } from "svelte/elements";
import type { ChatMemberEntry } from "../chat-utils.js";
import { cn } from "../utils.js";

type Props = Omit<HTMLAttributes<HTMLUListElement>, "children" | "class"> & {
	ref?: HTMLUListElement | null;
	members: readonly ChatMemberEntry[];
	class?: string;
};

let { ref = $bindable(null), members, class: className = "", ...rest }: Props = $props();
</script>

<ul
	bind:this={ref}
	{...rest}
	data-slot="chat-member-list"
	class={cn("cn-chat-member-list", className)}
>
	{#each members as member (member.id)}
		<li class="cn-chat-member-row">
			{@render member.avatar?.()}
			<div class="cn-chat-member-meta">
				<span class={cn("cn-chat-member-name", member.dimmed && "cn-chat-member-dimmed")}>
					{member.name}
				</span>
				{@render member.badges?.()}
			</div>
			{@render member.action?.()}
		</li>
	{/each}
</ul>
