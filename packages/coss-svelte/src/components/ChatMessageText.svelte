<script lang="ts">
import type { HTMLAttributes } from "svelte/elements";
import { cn } from "../utils.js";

type Props = Omit<HTMLAttributes<HTMLParagraphElement>, "children" | "class"> & {
	text: string;
	mentions?: readonly string[];
	class?: string;
};

let { text, mentions = [], class: className = "", ...rest }: Props = $props();

let mentionSet = $derived(new Set(mentions.map((name) => `@${name}`)));
let parts = $derived(text.split(/(@[\p{L}\p{N}_.-]+)/u));
</script>

<p {...rest} data-slot="chat-message-text" class={cn("cn-chat-message-text", className)}>
	{#each parts as part, index (index)}
		{@const prev = index > 0 ? (parts[index - 1] ?? "") : ""}
		{@const validPrefix = index === 0 || /(?:^|\s)$/.test(prev)}
		{@const mention = validPrefix
			? mentionSet.has(part)
				? part
				: part.replace(/[.-]+$/, "")
			: ""}
		{#if validPrefix && mention && mentionSet.has(mention)}
			<span><span class="cn-chat-mention">{mention}</span>{part.slice(mention.length)}</span>
		{:else}
			{part}
		{/if}
	{/each}
</p>
