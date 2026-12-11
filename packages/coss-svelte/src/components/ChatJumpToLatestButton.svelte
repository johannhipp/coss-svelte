<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLButtonAttributes } from "svelte/elements";
import { cn } from "../utils.js";
import Button from "./Button.svelte";

type Props = Omit<HTMLButtonAttributes, "children" | "class" | "type"> & {
	label?: string;
	class?: string;
	children?: Snippet;
};

let { label, class: className = "", children, ...rest }: Props = $props();
</script>

<div data-slot="chat-jump-to-latest" class="cn-chat-jump-to-latest">
	<Button variant="outline" size="xs" class={cn("cn-chat-jump-button", className)} {...rest}>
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
		>
			<path d="M12 5v14" />
			<path d="m19 12-7 7-7-7" />
		</svg>
		{#if children}
			{@render children()}
		{:else if label}
			{label}
		{/if}
	</Button>
</div>
