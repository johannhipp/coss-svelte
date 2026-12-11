<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLButtonAttributes } from "svelte/elements";
import { getComposerState } from "../internal/composer-context.svelte.js";
import type { ComposerItemValue } from "../internal/composer-document.js";
import { cn } from "../utils.js";

type Props = Omit<HTMLButtonAttributes, "children" | "class" | "type" | "value"> & {
	ref?: HTMLButtonElement | null;
	value?: ComposerItemValue;
	disabled?: boolean;
	class?: string;
	children?: Snippet;
};

let {
	ref = $bindable(null),
	value,
	disabled = false,
	class: className = "",
	children,
	...rest
}: Props = $props();

const composer = getComposerState();

let isDisabled = $derived(Boolean(disabled || value?.disabled));
let highlighted = $derived(
	Boolean(!isDisabled && value && composer?.highlightedItem?.id === value.id)
);
let itemId = $derived(
	value && composer?.listId ? `${composer.listId}-item-${value.id}` : undefined
);

$effect(() => {
	if (!composer || !value) return;
	composer.registerItemElement(value.id, ref);
	return () => composer.registerItemElement(value.id, null);
});
</script>

<button
	bind:this={ref}
	{...rest}
	id={itemId}
	type="button"
	role="option"
	tabindex={-1}
	aria-selected={highlighted ? "true" : "false"}
	data-slot="composer-item"
	data-highlighted={highlighted ? "" : undefined}
	data-disabled={isDisabled ? "" : undefined}
	disabled={isDisabled}
	class={cn("cn-composer-item", className)}
	onmousedown={(event) => {
		event.preventDefault();
	}}
	onmousemove={() => {
		if (!isDisabled && value) composer?.highlightItem(value);
	}}
	onclick={(event) => {
		if (event.defaultPrevented || isDisabled || !value) return;
		composer?.selectItem(value);
	}}
>
	{#if children}
		{@render children()}
	{:else if value}
		{value.label}
	{/if}
</button>
