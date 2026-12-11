<script lang="ts">
import { mount, type Snippet, unmount } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import ComposerTokenMount from "../internal/ComposerTokenMount.svelte";
import { getComposerState } from "../internal/composer-context.svelte.js";
import type { ComposerTokenPart, ComposerTokenVariant } from "../internal/composer-document.js";
import { cn } from "../utils.js";
import ScrollArea from "./ScrollArea.svelte";
import ScrollAreaScrollbar from "./ScrollAreaScrollbar.svelte";
import ScrollAreaThumb from "./ScrollAreaThumb.svelte";
import ScrollAreaViewport from "./ScrollAreaViewport.svelte";

type Props = Omit<HTMLAttributes<HTMLElement>, "children" | "class" | "contenteditable"> & {
	ref?: HTMLElement | null;
	mode?: "editable" | "textarea";
	placeholder?: string;
	rows?: number;
	tokenVariant?: ComposerTokenVariant;
	renderToken?: Snippet<[ComposerTokenPart]>;
	class?: string;
};

let {
	ref = $bindable<HTMLElement | null>(null),
	mode = "editable",
	placeholder,
	rows,
	tokenVariant = "default",
	renderToken,
	class: className = "",
	...rest
}: Props = $props();

const composer = getComposerState();

let scrollEl = $state<HTMLElement | null>(null);
let inputEl = $state<HTMLElement | null>(null);
const mountedTokens = new Map<HTMLElement, ReturnType<typeof mount>>();

function cleanupMountedTokens() {
	for (const [host, instance] of mountedTokens) {
		if (!host.isConnected) {
			void unmount(instance);
			mountedTokens.delete(host);
		}
	}
}

function syncMountedTokens() {
	cleanupMountedTokens();
	const input = inputEl;
	if (!input || mode === "textarea") return;
	if (!renderToken && tokenVariant === "default") return;

	const hosts = input.querySelectorAll<HTMLElement>('[data-slot="composer-token-renderer"]');
	for (const host of hosts) {
		const tokenEl = host.parentElement;
		if (!tokenEl) continue;
		const fallback = host.previousElementSibling;
		if (fallback instanceof HTMLElement) fallback.hidden = true;
		if (mountedTokens.has(host)) continue;

		const token: ComposerTokenPart = {
			type: tokenEl.dataset.composerToken === "action" ? "action" : "mention",
			id: tokenEl.dataset.id ?? "",
			label: tokenEl.dataset.label ?? "",
			trigger: tokenEl.dataset.trigger ?? "@",
			...(tokenEl.dataset.kind ? { kind: tokenEl.dataset.kind } : {}),
			...(tokenEl.dataset.data !== undefined ? { data: tokenEl.dataset.data } : {}),
			...(tokenEl.dataset.text !== undefined ? { text: tokenEl.dataset.text } : {}),
		};
		const instance = mount(ComposerTokenMount, {
			target: host,
			props: { token, variant: tokenVariant, renderToken },
		});
		mountedTokens.set(host, instance);
	}
}

$effect(() => {
	ref = inputEl;
	if (!composer) return;
	composer.inputElement = inputEl;
	composer.scrollElement = scrollEl;
});

$effect(() => {
	if (!composer || !inputEl) return;
	void composer.value;
	void composer.disabled;
	void composer.readOnly;
	composer.syncExternalValue();
	composer.measureLayout();
});

$effect(() => {
	if (!composer || !inputEl) return;
	void composer.tokenVersion;
	void renderToken;
	void tokenVariant;
	syncMountedTokens();
});

$effect(() => {
	return () => {
		for (const instance of mountedTokens.values()) {
			void unmount(instance);
		}
		mountedTokens.clear();
	};
});

$effect(() => {
	if (typeof window === "undefined" || !composer || !inputEl) return;
	const input = inputEl;
	const frame = composer.rootElement;
	let frameId: number | null = null;
	const scheduleMeasure = () => {
		if (frameId !== null) return;
		frameId = requestAnimationFrame(() => {
			frameId = null;
			composer.measureLayout();
		});
	};
	const observer =
		typeof ResizeObserver !== "undefined" ? new ResizeObserver(scheduleMeasure) : null;
	observer?.observe(input);
	if (frame) observer?.observe(frame);
	input.addEventListener("input", scheduleMeasure);
	window.addEventListener("resize", scheduleMeasure);
	document.fonts?.addEventListener("loadingdone", scheduleMeasure);
	composer.measureLayout();
	return () => {
		if (frameId !== null) cancelAnimationFrame(frameId);
		observer?.disconnect();
		input.removeEventListener("input", scheduleMeasure);
		window.removeEventListener("resize", scheduleMeasure);
		document.fonts?.removeEventListener("loadingdone", scheduleMeasure);
	};
});

$effect(() => {
	if (!composer || !inputEl || mode === "textarea" || composer.disabled || composer.readOnly)
		return;
	const input = inputEl;
	const onBeforeInput = (event: InputEvent) => composer.handleBeforeInput(event);
	input.addEventListener("beforeinput", onBeforeInput);
	return () => input.removeEventListener("beforeinput", onBeforeInput);
});

let isEmptyEditable = $derived(
	mode !== "textarea" && Boolean(composer?.isEmpty && !composer?.isComposing)
);
let listId = $derived(composer?.popupOpen && composer.listId ? composer.listId : undefined);
let activeDescendant = $derived(composer?.popupOpen ? composer.highlightedItemId : undefined);
</script>

<ScrollArea
	bind:ref={scrollEl}
	data-slot="composer-scroll-area"
	class="cn-composer-scroll-area"
>
	<ScrollAreaViewport data-slot="scroll-area-viewport" class="cn-composer-scroll-viewport">
		{#if mode === "textarea"}
			<textarea
				bind:this={inputEl}
				{...rest}
				{rows}
				data-slot="composer-input"
				disabled={composer?.disabled}
				readonly={composer?.readOnly}
				{placeholder}
				aria-multiline="true"
				class={cn("cn-composer-input", "cn-composer-input-textarea", className)}
				oninput={() => composer?.handleInput()}
				onkeydown={(event) => composer?.handleKeyDown(event)}
				onkeyup={(event) => composer?.handleKeyUp(event)}
				oncompositionstart={() => composer?.handleCompositionStart()}
				oncompositionend={() => composer?.handleCompositionEnd()}
				onfocus={() => composer?.handleInputFocus()}
				onblur={() => composer?.handleInputBlur()}
			></textarea>
		{:else}
			<!-- Dynamic role is always interactive ("combobox" or "textbox"). -->
			<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
			<div
				bind:this={inputEl}
				{...rest}
				data-slot="composer-input"
				contenteditable={composer?.disabled || composer?.readOnly ? "false" : "true"}
				role={composer?.suggestionsEnabled ? "combobox" : "textbox"}
				tabindex={composer?.disabled ? -1 : 0}
				aria-multiline={composer?.suggestionsEnabled ? undefined : "true"}
				aria-disabled={composer?.disabled ? "true" : undefined}
				aria-readonly={composer?.readOnly ? "true" : undefined}
				aria-autocomplete={composer?.suggestionsEnabled ? "list" : undefined}
				aria-expanded={composer?.suggestionsEnabled
					? composer.popupOpen
						? "true"
						: "false"
					: undefined}
				aria-controls={listId}
				aria-activedescendant={activeDescendant}
				aria-placeholder={composer?.suggestionsEnabled ? undefined : placeholder}
				data-placeholder={placeholder}
				data-empty={isEmptyEditable ? "" : undefined}
				class={cn("cn-composer-input", className)}
				oninput={() => composer?.handleInput()}
				onkeydown={(event) => composer?.handleKeyDown(event)}
				onkeyup={(event) => composer?.handleKeyUp(event)}
				onclick={() => composer?.updateQuery()}
				onfocus={() => composer?.handleInputFocus()}
				onblur={(event) => {
					if (
						event.relatedTarget instanceof Element &&
						event.relatedTarget.closest('[data-slot="composer-popup"]')
					) {
						return;
					}
					composer?.handleInputBlur();
				}}
				oncompositionstart={() => composer?.handleCompositionStart()}
				oncompositionend={() => composer?.handleCompositionEnd()}
				oncopy={(event) => composer?.handleCopy(event)}
				oncut={(event) => composer?.handleCut(event)}
				onpaste={(event) => composer?.handlePaste(event)}
				ondrop={(event) => composer?.handleDrop(event)}
			></div>
		{/if}
	</ScrollAreaViewport>
	<ScrollAreaScrollbar orientation="vertical">
		<ScrollAreaThumb />
	</ScrollAreaScrollbar>
</ScrollArea>
