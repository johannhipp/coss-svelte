<script lang="ts">
import type { Snippet } from "svelte";
import { cn } from "../utils.js";
import Empty from "./Empty.svelte";
import EmptyContent from "./EmptyContent.svelte";
import EmptyDescription from "./EmptyDescription.svelte";
import EmptyHeader from "./EmptyHeader.svelte";
import EmptyMedia from "./EmptyMedia.svelte";
import EmptyTitle from "./EmptyTitle.svelte";

type Props = {
	title: string;
	description: string;
	icon?: Snippet;
	children?: Snippet;
	class?: string;
};

let { title, description, icon, children, class: className = "" }: Props = $props();
</script>

<Empty role="status" class={cn("cn-chat-empty-state", className)}>
	<EmptyHeader>
		{#if icon}
			<EmptyMedia data-variant="icon" class="cn-chat-empty-media">
				{@render icon()}
			</EmptyMedia>
		{/if}
		<EmptyTitle>{title}</EmptyTitle>
		<EmptyDescription>{description}</EmptyDescription>
	</EmptyHeader>
	{#if children}
		<EmptyContent>{@render children()}</EmptyContent>
	{/if}
</Empty>
