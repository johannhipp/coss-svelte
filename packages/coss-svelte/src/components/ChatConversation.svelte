<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import type { ChatScrollController } from "../chat-utils.js";
import { cn } from "../utils.js";
import ChatJumpToLatestButton from "./ChatJumpToLatestButton.svelte";
import ScrollArea from "./ScrollArea.svelte";
import ScrollAreaCorner from "./ScrollAreaCorner.svelte";
import ScrollAreaScrollbar from "./ScrollAreaScrollbar.svelte";
import ScrollAreaThumb from "./ScrollAreaThumb.svelte";
import ScrollAreaViewport from "./ScrollAreaViewport.svelte";

type Props = Omit<HTMLAttributes<HTMLDivElement>, "children" | "class"> & {
	ref?: HTMLDivElement | null;
	scroll: ChatScrollController;
	label: string;
	jumpLabel?: string;
	jumpContent?: Snippet;
	contentClassName?: string;
	overlay?: Snippet;
	inactive?: boolean;
	live?: "polite" | "off";
	class?: string;
	children?: Snippet;
};

let {
	ref = $bindable(null),
	scroll,
	label,
	jumpLabel = "Jump to latest",
	jumpContent,
	contentClassName = "",
	overlay,
	inactive = false,
	live,
	class: className = "",
	children,
	...rest
}: Props = $props();

let overflowStart = $state(false);
let overflowEnd = $state(false);

function updateOverflow() {
	const viewport = scroll.viewportRef;
	if (!viewport) {
		overflowStart = false;
		overflowEnd = false;
		return;
	}
	overflowStart = viewport.scrollTop > 1;
	overflowEnd = viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight > 1;
}

function handleScroll(event: Event) {
	scroll.onScroll(event);
	updateOverflow();
}

$effect(() => {
	const viewport = scroll.viewportRef;
	if (!viewport || typeof ResizeObserver === "undefined") return;
	updateOverflow();
	const observer = new ResizeObserver(updateOverflow);
	observer.observe(viewport);
	if (viewport.firstElementChild) observer.observe(viewport.firstElementChild);
	return () => observer.disconnect();
});
</script>

<div
	bind:this={ref}
	{...rest}
	data-slot="chat-conversation"
	class={cn("cn-chat-conversation", className)}
>
	<ScrollArea
		inert={inactive ? true : undefined}
		data-overflow-y-start={overflowStart ? "" : undefined}
		data-overflow-y-end={overflowEnd ? "" : undefined}
		class="cn-chat-scroll-area"
	>
		<ScrollAreaViewport
			bind:ref={scroll.viewportRef}
			role="log"
			tabindex={inactive ? -1 : 0}
			aria-label={label}
			aria-live={live}
			aria-relevant="additions text"
			class="cn-chat-scroll-viewport"
			onscroll={handleScroll}
		>
			<div class={cn("cn-chat-scroll-content", contentClassName)}>
				{@render children?.()}
			</div>
		</ScrollAreaViewport>
		<ScrollAreaScrollbar orientation="vertical">
			<ScrollAreaThumb />
		</ScrollAreaScrollbar>
		<ScrollAreaScrollbar orientation="horizontal">
			<ScrollAreaThumb />
		</ScrollAreaScrollbar>
		<ScrollAreaCorner />
	</ScrollArea>
	{#if scroll.showJump && !inactive}
		<div class="cn-chat-jump-wrap">
			<ChatJumpToLatestButton onclick={scroll.scrollToLatest}>
				{#if jumpContent}
					{@render jumpContent()}
				{:else}
					{jumpLabel}
				{/if}
			</ChatJumpToLatestButton>
		</div>
	{/if}
	{@render overlay?.()}
</div>
