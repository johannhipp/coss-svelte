<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import type { ComposerTokenPart, ComposerTokenVariant } from "../internal/composer-document.js";
import { cn } from "../utils.js";

type Props = Omit<HTMLAttributes<HTMLSpanElement>, "children" | "class" | "contenteditable"> & {
	variant?: ComposerTokenVariant;
	token: ComposerTokenPart;
	icon?: Snippet;
	class?: string;
	children?: Snippet;
};

let {
	variant = "default",
	token,
	icon,
	class: className = "",
	children,
	...rest
}: Props = $props();
</script>

<span
	{...rest}
	contenteditable="false"
	data-slot="composer-token"
	data-variant={variant}
	data-type={token.type}
	data-kind={token.kind}
	class={cn("cn-composer-token", className)}
>
	{#if variant === "chip" && icon}
		<span aria-hidden="true" data-slot="composer-token-icon" class="cn-composer-token-icon">
			{@render icon()}
		</span>
	{/if}
	<span data-slot="composer-token-label" class="cn-composer-token-label">
		{#if variant === "default"}{token.trigger}{/if}
		{#if children}
			{@render children()}
		{:else}
			{token.label}
		{/if}
	</span>
</span>
