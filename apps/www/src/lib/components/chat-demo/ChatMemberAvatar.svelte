<script lang="ts">
import { Avatar, AvatarFallback, cn } from "coss-svelte";
import { CHAT_MEMBERS, type MemberId } from "./chat-demo-state.js";

let {
	member,
	class: className = "",
}: {
	member: MemberId;
	class?: string;
} = $props();

let profile = $derived(CHAT_MEMBERS[member]);
</script>

<Avatar aria-hidden="true" class={cn("size-7 text-[.625rem]", className)}>
	<AvatarFallback class={profile.color}>{profile.initials}</AvatarFallback>
</Avatar>
