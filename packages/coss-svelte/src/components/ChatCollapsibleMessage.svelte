<script lang="ts">
import type { Snippet } from "svelte";
import type { ChatMessageSide } from "../chat-utils.js";
import { splitChatMessagePreview } from "../internal/split-chat-message-preview.js";
import { cn } from "../utils.js";
import Collapsible from "./Collapsible.svelte";
import CollapsibleContent from "./CollapsibleContent.svelte";
import CollapsibleTrigger from "./CollapsibleTrigger.svelte";

type Props = {
	text: string;
	showMoreLabel: string;
	showLessLabel: string;
	side: ChatMessageSide;
	maxPreviewLength?: number;
	defaultOpen?: boolean;
	open?: boolean;
	onOpenChange?: (open: boolean) => void;
	renderText?: Snippet<[string]>;
	class?: string;
};

let {
	text,
	showMoreLabel,
	showLessLabel,
	side,
	maxPreviewLength = 500,
	defaultOpen = false,
	open = $bindable<boolean | undefined>(undefined),
	onOpenChange,
	renderText,
	class: className = "",
}: Props = $props();

// Capture defaultOpen once for uncontrolled initial state.
// svelte-ignore state_referenced_locally
let internalOpen = $state(defaultOpen);
let isOpen = $derived(open ?? internalOpen);
let split = $derived(splitChatMessagePreview(text, maxPreviewLength));

function handleOpenChange(nextOpen: boolean) {
	if (open !== undefined) {
		open = nextOpen;
	} else {
		internalOpen = nextOpen;
	}
	onOpenChange?.(nextOpen);
}
</script>

{#if !split.remainder}
	<div class={cn("cn-chat-collapsible-static", className)}>
		{#if renderText}
			{@render renderText(text)}
		{:else}
			<p class="cn-chat-message-text">{text}</p>
		{/if}
	</div>
{:else}
	<Collapsible
		open={isOpen}
		onOpenChange={handleOpenChange}
		class={cn("cn-chat-collapsible", className)}
	>
		<div class="cn-chat-collapsible-grid">
			<div
				data-slot="chat-collapsible-preview"
				aria-hidden={isOpen ? "true" : undefined}
				class={cn("cn-chat-collapsible-preview", isOpen && "cn-chat-invisible")}
			>
				{#if renderText}
					{@render renderText(split.preview)}
				{:else}
					<p class="cn-chat-message-text">{split.preview}</p>
				{/if}
			</div>
			<CollapsibleContent class="cn-chat-collapsible-panel">
				<div
					aria-hidden={!isOpen ? "true" : undefined}
					class={isOpen ? undefined : "cn-chat-invisible"}
				>
					{#if renderText}
						{@render renderText(text)}
					{:else}
						<p class="cn-chat-message-text">{text}</p>
					{/if}
				</div>
			</CollapsibleContent>
		</div>
		<CollapsibleTrigger
			data-side={side}
			class="cn-chat-collapsible-trigger"
		>
			{isOpen ? showLessLabel : showMoreLabel}
			{#if isOpen}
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
					class="cn-chat-collapsible-icon"
				>
					<path d="m18 15-6-6-6 6" />
				</svg>
			{:else}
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
					class="cn-chat-collapsible-icon"
				>
					<path d="m6 9 6 6 6-6" />
				</svg>
			{/if}
		</CollapsibleTrigger>
	</Collapsible>
{/if}
