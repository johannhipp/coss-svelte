<script lang="ts">
import Sidebar from "../src/components/Sidebar.svelte";
import SidebarContent from "../src/components/SidebarContent.svelte";
import SidebarGroup from "../src/components/SidebarGroup.svelte";
import SidebarInset from "../src/components/SidebarInset.svelte";
import SidebarMenu from "../src/components/SidebarMenu.svelte";
import SidebarMenuButton from "../src/components/SidebarMenuButton.svelte";
import SidebarMenuItem from "../src/components/SidebarMenuItem.svelte";
import SidebarMenuSkeleton from "../src/components/SidebarMenuSkeleton.svelte";
import SidebarProvider from "../src/components/SidebarProvider.svelte";
import SidebarRail from "../src/components/SidebarRail.svelte";
import SidebarTrigger from "../src/components/SidebarTrigger.svelte";
import SidebarConsumerProbe from "./SidebarConsumerProbe.svelte";

type Props = {
	defaultOpen?: boolean;
	collapsible?: "offcanvas" | "icon" | "none";
	side?: "left" | "right";
	variant?: "sidebar" | "floating" | "inset";
	cookieName?: string | false;
	keyboardShortcut?: string | false;
	onOpenChange?: (open: boolean) => void;
};

let {
	defaultOpen = true,
	collapsible = "icon",
	side = "left",
	variant = "sidebar",
	cookieName = false,
	keyboardShortcut = "b",
	onOpenChange,
}: Props = $props();
</script>

<SidebarProvider {defaultOpen} {cookieName} {keyboardShortcut} {onOpenChange}>
	<Sidebar {collapsible} {side} {variant} label="App navigation">
		<SidebarContent>
			<SidebarGroup>
				<SidebarMenu>
					<SidebarMenuItem>
						<SidebarMenuButton tooltip="Dashboard" isActive data-testid="nav-dashboard">
							<span>Dashboard</span>
						</SidebarMenuButton>
					</SidebarMenuItem>
					<SidebarMenuItem>
						<SidebarMenuButton
							href="#projects"
							tooltip="Projects"
							data-testid="nav-projects"
						>
							<span>Projects</span>
						</SidebarMenuButton>
					</SidebarMenuItem>
				</SidebarMenu>
			</SidebarGroup>
		</SidebarContent>
		<SidebarRail />
	</Sidebar>
	<SidebarInset>
		<SidebarTrigger />
		<SidebarConsumerProbe />
		<SidebarMenuSkeleton showIcon width="55%" data-testid="skeleton-row" />
	</SidebarInset>
</SidebarProvider>
