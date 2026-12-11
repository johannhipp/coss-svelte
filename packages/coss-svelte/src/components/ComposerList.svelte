<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import { getComposerState } from "../internal/composer-context.svelte.js";
import type { ComposerItemValue } from "../internal/composer-document.js";
import { cn } from "../utils.js";
import ComposerItem from "./ComposerItem.svelte";
import ScrollArea from "./ScrollArea.svelte";
import ScrollAreaScrollbar from "./ScrollAreaScrollbar.svelte";
import ScrollAreaThumb from "./ScrollAreaThumb.svelte";
import ScrollAreaViewport from "./ScrollAreaViewport.svelte";

type Props = Omit<HTMLAttributes<HTMLDivElement>, "children" | "class" | "id"> & {
	ref?: HTMLDivElement | null;
	id?: string;
	class?: string;
	children?: Snippet<[ComposerItemValue[]]>;
};

const generatedId = $props.id();

let {
	ref = $bindable(null),
	id = generatedId,
	class: className = "",
	children,
	...rest
}: Props = $props();

const composer = getComposerState();

$effect(() => {
	if (composer) composer.listId = id;
});

let items = $derived<ComposerItemValue[]>([...(composer?.options ?? [])]);
</script>

<ScrollArea class="cn-composer-list-scroll">
	<ScrollAreaViewport class="cn-composer-list-viewport">
		<div
			bind:this={ref}
			{...rest}
			{id}
			role="listbox"
			data-slot="composer-list"
			class={cn("cn-composer-list", className)}
		>
			{#if children}
				{@render children(items)}
			{:else}
				{#each items as item (item.id)}
					<ComposerItem value={item} />
				{/each}
			{/if}
		</div>
	</ScrollAreaViewport>
	<ScrollAreaScrollbar orientation="vertical">
		<ScrollAreaThumb />
	</ScrollAreaScrollbar>
</ScrollArea>
