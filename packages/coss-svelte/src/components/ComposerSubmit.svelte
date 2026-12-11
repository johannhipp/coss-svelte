<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLButtonAttributes } from "svelte/elements";
import { getComposerState } from "../internal/composer-context.svelte.js";
import { cn } from "../utils.js";

type Variant =
	| "default"
	| "primary"
	| "secondary"
	| "outline"
	| "ghost"
	| "destructive"
	| "destructive-outline"
	| "link";

type Size =
	| "default"
	| "md"
	| "xs"
	| "sm"
	| "lg"
	| "xl"
	| "icon"
	| "icon-xs"
	| "icon-sm"
	| "icon-lg"
	| "icon-xl";

type Props = Omit<HTMLButtonAttributes, "children" | "class" | "type"> & {
	ref?: HTMLButtonElement | null;
	variant?: Variant;
	size?: Size;
	disabled?: boolean;
	child?: Snippet<[{ props: HTMLButtonAttributes }]>;
	class?: string;
	children?: Snippet;
};

const variantClassMap: Record<Variant, string> = {
	default: "primary",
	primary: "primary",
	secondary: "secondary",
	outline: "outline",
	ghost: "ghost",
	destructive: "destructive",
	"destructive-outline": "destructive-outline",
	link: "link",
};

const sizeClassMap: Record<Size, string> = {
	default: "md",
	md: "md",
	xs: "xs",
	sm: "sm",
	lg: "lg",
	xl: "xl",
	icon: "icon",
	"icon-xs": "icon-xs",
	"icon-sm": "icon-sm",
	"icon-lg": "icon-lg",
	"icon-xl": "icon-xl",
};

let {
	ref = $bindable(null),
	variant = "default",
	size = "icon",
	disabled,
	child,
	class: className = "",
	children,
	onpointerdown,
	onmousedown,
	onclick,
	...rest
}: Props = $props();

const composer = getComposerState();

let isDisabled = $derived(Boolean(disabled ?? !(composer?.canSubmit ?? true)));
let variantClass = $derived(variantClassMap[variant] ?? variant);
let sizeClass = $derived(sizeClassMap[size] ?? size);

function preserveInputFocus(event: PointerEvent | MouseEvent) {
	const target = event.currentTarget;
	if (!(target instanceof HTMLElement)) return;
	const input = composer?.inputElement;
	if (event.button === 0 && input && input === target.ownerDocument.activeElement) {
		event.preventDefault();
	}
}

function handlePointerDown(
	event: PointerEvent & { currentTarget: EventTarget & HTMLButtonElement }
) {
	onpointerdown?.(event);
	if (!event.defaultPrevented) preserveInputFocus(event);
}

function handleMouseDown(event: MouseEvent & { currentTarget: EventTarget & HTMLButtonElement }) {
	onmousedown?.(event);
	if (!event.defaultPrevented) preserveInputFocus(event);
}

function handleClick(event: MouseEvent & { currentTarget: EventTarget & HTMLButtonElement }) {
	onclick?.(event);
	if (event.defaultPrevented || isDisabled) return;
	event.preventDefault();
	composer?.submit();
}

let buttonProps = $derived<HTMLButtonAttributes>({
	...rest,
	type: "button",
	"data-slot": "composer-submit",
	disabled: isDisabled,
	class: cn(
		"cn-button",
		`cn-button-${variantClass}`,
		`cn-button-${sizeClass}`,
		"cn-composer-submit",
		className
	),
	onpointerdown: handlePointerDown,
	onmousedown: handleMouseDown,
	onclick: handleClick,
});
</script>

{#if child}
	{@render child({ props: buttonProps })}
{:else}
	<button bind:this={ref} {...buttonProps}>
		{#if children}
			{@render children()}
		{:else}
			<svg
				aria-hidden="true"
				width="16"
				height="16"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
			>
				<path d="m5 12 7-7 7 7" />
				<path d="M12 19V5" />
			</svg>
		{/if}
	</button>
{/if}
