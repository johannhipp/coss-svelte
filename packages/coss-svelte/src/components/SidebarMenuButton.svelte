<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLAnchorAttributes, HTMLButtonAttributes } from "svelte/elements";
import { mergeTriggerProps } from "../internal/props.js";
import SidebarMenuTooltip from "../internal/SidebarMenuTooltip.svelte";
import { getSidebarContext, getSidebarSideContext } from "../internal/sidebar-context.svelte.js";
import { cn } from "../utils.js";

type ButtonSize = "default" | "sm" | "lg";
type ButtonVariant = "default" | "outline";
type AnchorProps = HTMLAnchorAttributes & {
	href: string;
	type?: never;
	isActive?: boolean;
	size?: ButtonSize;
	variant?: ButtonVariant;
	tooltip?: string;
	children?: Snippet;
};
type ButtonProps = HTMLButtonAttributes & {
	href?: undefined;
	isActive?: boolean;
	size?: ButtonSize;
	variant?: ButtonVariant;
	tooltip?: string;
	children?: Snippet;
};
type Props = AnchorProps | ButtonProps;
let props: Props = $props();

const sidebar = getSidebarContext();
const getSide = getSidebarSideContext();

let showTooltip = $derived(
	Boolean(props.tooltip) && sidebar?.state === "collapsed" && !sidebar?.isMobile
);
let tooltipSide = $derived<"left" | "right">(getSide?.() === "right" ? "left" : "right");

function isAnchorProps(value: Props): value is AnchorProps {
	return typeof value.href === "string";
}

function getAnchorRest(value: AnchorProps) {
	const {
		isActive: _isActive,
		size: _size,
		variant: _variant,
		tooltip: _tooltip,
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
		tooltip: _tooltip,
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
	{#if showTooltip}
		<SidebarMenuTooltip tooltip={props.tooltip ?? ""} side={tooltipSide}>
			{#snippet trigger(triggerProps)}
				{@const merged = mergeTriggerProps(triggerProps, rest)}
				<a
					data-slot="sidebar-menu-button"
					data-sidebar="menu-button"
					data-active={props.isActive ?? false}
					data-size={props.size ?? "default"}
					data-variant={props.variant ?? "default"}
					{...merged}
					{href}
					class={cn("cn-sidebar-menu-button", String(merged.class ?? ""), props.class ?? "")}
				>
					{@render props.children?.()}
				</a>
			{/snippet}
		</SidebarMenuTooltip>
	{:else}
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
	{/if}
{:else}
	{@const { type, rest } = getButtonRest(props)}
	{#if showTooltip}
		<SidebarMenuTooltip tooltip={props.tooltip ?? ""} side={tooltipSide}>
			{#snippet trigger(triggerProps)}
				{@const merged = mergeTriggerProps(triggerProps, rest)}
				<button
					data-slot="sidebar-menu-button"
					data-sidebar="menu-button"
					data-active={props.isActive ?? false}
					data-size={props.size ?? "default"}
					data-variant={props.variant ?? "default"}
					{type}
					{...merged}
					class={cn("cn-sidebar-menu-button", String(merged.class ?? ""), props.class ?? "")}
				>
					{@render props.children?.()}
				</button>
			{/snippet}
		</SidebarMenuTooltip>
	{:else}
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
{/if}
