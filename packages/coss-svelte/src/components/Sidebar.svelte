<script lang="ts">
import type { Snippet } from "svelte";
import type { NativeProps } from "../internal/props.js";
import { getSidebarContext, setSidebarSideContext } from "../internal/sidebar-context.svelte.js";
import { cn } from "../utils.js";
import Sheet from "./Sheet.svelte";
import SheetDescription from "./SheetDescription.svelte";
import SheetPopup from "./SheetPopup.svelte";
import SheetTitle from "./SheetTitle.svelte";

type SidebarItem = string | { label?: string; href?: string };
type Props = NativeProps & {
	items?: SidebarItem[];
	label?: string;
	mobileTitle?: string;
	mobileDescription?: string;
	side?: "left" | "right";
	variant?: "sidebar" | "floating" | "inset";
	collapsible?: "offcanvas" | "icon" | "none";
	state?: "expanded" | "collapsed";
	children?: Snippet;
};

let {
	items = [],
	label = "Sidebar",
	mobileTitle = "Sidebar",
	mobileDescription = "Displays the mobile sidebar navigation.",
	side = "left",
	variant = "sidebar",
	collapsible = "offcanvas",
	state = "expanded",
	class: className = "",
	children,
	...rest
}: Props = $props();

setSidebarSideContext(() => side);

const sidebar = getSidebarContext();
let effectiveState = $derived(
	collapsible === "none" ? "expanded" : sidebar ? sidebar.state : state
);
</script>

{#snippet sidebarBody()}
	{#if items.length}
		<nav class="cn-sidebar-legacy-nav">
			{#each items as item}
				{@const itemObject = typeof item === "object" && item !== null ? item : null}
				<a href={itemObject?.href ?? "#"}>{itemObject?.label ?? item}</a>
			{/each}
		</nav>
	{/if}
	{@render children?.()}
{/snippet}

{#if sidebar?.isMobile && collapsible !== "none"}
	<Sheet open={sidebar.openMobile} onOpenChange={(next) => sidebar.setOpenMobile(next)}>
		<SheetPopup {side} showCloseButton={false} class="cn-sidebar-mobile-sheet">
			<div class="sr-only">
				<SheetTitle>{mobileTitle}</SheetTitle>
				<SheetDescription>{mobileDescription}</SheetDescription>
			</div>
			<aside
				data-slot="sidebar"
				data-sidebar="sidebar"
				data-mobile="true"
				data-side={side}
				data-variant={variant}
				data-collapsible={collapsible}
				data-state="expanded"
				class={cn("cn-sidebar cn-sidebar-mobile-panel", className)}
				aria-label={label}
				{...rest}
			>
				{@render sidebarBody()}
			</aside>
		</SheetPopup>
	</Sheet>
{:else}
	<aside
		data-slot="sidebar"
		data-sidebar="sidebar"
		data-side={side}
		data-variant={variant}
		data-collapsible={collapsible}
		data-state={effectiveState}
		class={cn("cn-sidebar", className)}
		aria-label={label}
		{...rest}
	>
		{@render sidebarBody()}
	</aside>
{/if}
