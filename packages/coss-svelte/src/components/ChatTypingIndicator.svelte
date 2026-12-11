<script lang="ts">
import type { HTMLAttributes } from "svelte/elements";
import { cn } from "../utils.js";

type Props = Omit<HTMLAttributes<HTMLDivElement>, "children" | "class"> & {
	ref?: HTMLDivElement | null;
	label: string;
	visible?: boolean;
	class?: string;
};

let {
	ref = $bindable(null),
	label,
	visible = true,
	class: className = "",
	...rest
}: Props = $props();
</script>

<div
	data-slot="chat-typing-region"
	data-visible={visible ? "" : undefined}
	class="cn-chat-typing-region"
>
	<div class="cn-chat-typing-inner">
		{#if visible}
			<div
				bind:this={ref}
				{...rest}
				role="status"
				data-slot="chat-typing-indicator"
				class={cn("cn-chat-typing-indicator", className)}
			>
				<div aria-hidden="true" class="cn-chat-typing-bubble">
					<span class="cn-chat-typing-dot" style="--dot-index: 0"></span>
					<span class="cn-chat-typing-dot" style="--dot-index: 1"></span>
					<span class="cn-chat-typing-dot" style="--dot-index: 2"></span>
				</div>
				<span class="cn-chat-typing-label">{label}</span>
			</div>
		{/if}
	</div>
</div>
