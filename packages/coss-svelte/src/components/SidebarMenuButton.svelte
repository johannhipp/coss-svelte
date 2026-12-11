<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLAnchorAttributes, HTMLButtonAttributes } from "svelte/elements";
import { cn } from "../utils.js";

type ButtonSize = "default" | "sm" | "lg";
type ButtonVariant = "default" | "outline";
type AnchorProps = HTMLAnchorAttributes & {
	href: string;
	type?: never;
	isActive?: boolean;
	size?: ButtonSize;
	variant?: ButtonVariant;
	children?: Snippet;
};
type ButtonProps = HTMLButtonAttributes & {
	href?: undefined;
	isActive?: boolean;
	size?: ButtonSize;
	variant?: ButtonVariant;
	children?: Snippet;
};
type Props = AnchorProps | ButtonProps;
let props: Props = $props();

function isAnchorProps(value: Props): value is AnchorProps {
	return typeof value.href === "string";
}

function getAnchorRest(value: AnchorProps) {
	const {
		isActive: _isActive,
		size: _size,
		variant: _variant,
		class: _class,
		children: _children,
		href,
		...rest
	} = value;
	return { href, rest };
}

function getButtonRest(value: ButtonProps) {
	const {
		isActive: _isActive,
		size: _size,
		variant: _variant,
		class: _class,
		children: _children,
		href: _href,
		type = "button",
		...rest
	} = value;
	return { type, rest };
}
</script>

{#if isAnchorProps(props)}
	{@const { href, rest } = getAnchorRest(props)}
	<a
		data-slot="sidebar-menu-button"
		data-sidebar="menu-button"
		data-active={props.isActive ?? false}
		data-size={props.size ?? "default"}
		data-variant={props.variant ?? "default"}
		{...rest}
		{href}
		class={cn("cn-sidebar-menu-button", props.class ?? "")}
	>
		{@render props.children?.()}
	</a>
{:else}
	{@const { type, rest } = getButtonRest(props)}
	<button
		data-slot="sidebar-menu-button"
		data-sidebar="menu-button"
		data-active={props.isActive ?? false}
		data-size={props.size ?? "default"}
		data-variant={props.variant ?? "default"}
		{type}
		{...rest}
		class={cn("cn-sidebar-menu-button", props.class ?? "")}
	>
		{@render props.children?.()}
	</button>
{/if}
