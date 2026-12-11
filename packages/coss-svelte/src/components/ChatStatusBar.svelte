<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import { cn } from "../utils.js";

type Props = Omit<HTMLAttributes<HTMLDivElement>, "children" | "class"> & {
	title: string;
	description: string;
	action?: Snippet;
	class?: string;
};

let { title, description, action, class: className = "", ...rest }: Props = $props();
</script>

<div
	{...rest}
	role="status"
	data-slot="chat-status-bar"
	class={cn("cn-chat-status-bar", className)}
>
	<div class="cn-chat-status-text">
		<p class="cn-chat-status-title">{title}</p>
		<p class="cn-chat-status-description">{description}</p>
	</div>
	{@render action?.()}
</div>
