<script lang="ts">
import type { HTMLButtonAttributes } from "svelte/elements";
import { cn } from "../utils.js";

type Props = Omit<HTMLButtonAttributes, "children" | "class" | "type"> & {
	author: string;
	preview: string;
	class?: string;
};

let { author, preview, class: className = "", ...rest }: Props = $props();
</script>

<button
	{...rest}
	type="button"
	data-slot="chat-reply-reference"
	class={cn("cn-chat-reply-reference", className)}
>
	<svg
		aria-hidden="true"
		width="14"
		height="14"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		stroke-width="2"
		stroke-linecap="round"
		stroke-linejoin="round"
		class="cn-chat-reply-reference-icon"
	>
		<polyline points="15 10 20 15 15 20" />
		<path d="M4 4v7a4 4 0 0 0 4 4h12" />
	</svg>
	<span class="cn-chat-reply-reference-body">
		<span class="cn-chat-reply-reference-author">{author}</span>
		<span class="cn-chat-reply-reference-preview">{preview}</span>
	</span>
</button>
