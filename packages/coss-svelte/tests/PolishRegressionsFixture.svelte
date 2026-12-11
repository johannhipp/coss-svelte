<script lang="ts">
import { ZonedDateTime } from "@internationalized/date";
import Accordion from "../src/components/Accordion.svelte";
import AccordionContent from "../src/components/AccordionContent.svelte";
import AccordionItem from "../src/components/AccordionItem.svelte";
import AccordionTrigger from "../src/components/AccordionTrigger.svelte";
import Button from "../src/components/Button.svelte";
import Collapsible from "../src/components/Collapsible.svelte";
import CollapsibleContent from "../src/components/CollapsibleContent.svelte";
import CollapsibleTrigger from "../src/components/CollapsibleTrigger.svelte";
import DatePicker from "../src/components/DatePicker.svelte";
import DotMatrixText from "../src/components/DotMatrixText.svelte";
import Drawer from "../src/components/Drawer.svelte";
import DrawerClose from "../src/components/DrawerClose.svelte";
import DrawerCreateHandle from "../src/components/DrawerCreateHandle.svelte";
import DrawerPopup from "../src/components/DrawerPopup.svelte";
import DrawerTitle from "../src/components/DrawerTitle.svelte";
import Sidebar from "../src/components/Sidebar.svelte";
import SidebarContent from "../src/components/SidebarContent.svelte";
import SidebarMenu from "../src/components/SidebarMenu.svelte";
import SidebarMenuButton from "../src/components/SidebarMenuButton.svelte";
import SidebarMenuItem from "../src/components/SidebarMenuItem.svelte";
import SidebarProvider from "../src/components/SidebarProvider.svelte";
import Tooltip from "../src/components/Tooltip.svelte";
import TooltipPopup from "../src/components/TooltipPopup.svelte";
import TooltipProvider from "../src/components/TooltipProvider.svelte";
import TooltipTrigger from "../src/components/TooltipTrigger.svelte";

let {
	drawerOpen = $bindable(true),
}: {
	drawerOpen?: boolean;
} = $props();

const zonedDate = new ZonedDateTime(2026, 7, 28, "America/Los_Angeles", -7 * 3600 * 1000, 22, 30);
</script>

<div data-testid="tooltip-shared-host">
	<TooltipProvider delayDuration={0}>
		<Tooltip>
			<TooltipTrigger data-testid="shared-tooltip-trigger">First tip</TooltipTrigger>
			<TooltipPopup>Shared tip 1</TooltipPopup>
		</Tooltip>
	</TooltipProvider>
</div>

<Drawer bind:open={drawerOpen}>
	<DrawerPopup data-testid="drag-drawer-popup">
		<DrawerCreateHandle data-testid="drag-drawer-handle" />
		<DrawerTitle>Drag sheet</DrawerTitle>
		<DrawerClose data-testid="drag-drawer-close">Dismiss</DrawerClose>
	</DrawerPopup>
</Drawer>

<SidebarProvider>
	<Sidebar>
		<SidebarContent>
			<SidebarMenu>
				<SidebarMenuItem>
					<SidebarMenuButton
						data-testid="sidebar-btn"
						isActive={true}
						size="lg"
						variant="outline"
						class="custom-sidebar-btn"
					>
						Home
					</SidebarMenuButton>
				</SidebarMenuItem>
			</SidebarMenu>
		</SidebarContent>
	</Sidebar>
</SidebarProvider>

<Accordion value="open-item">
	<AccordionItem value="open-item">
		<AccordionTrigger>Open section</AccordionTrigger>
		<AccordionContent data-testid="accordion-open-content">Visible body</AccordionContent>
	</AccordionItem>
	<AccordionItem value="closed-item">
		<AccordionTrigger>Closed section</AccordionTrigger>
		<AccordionContent data-testid="accordion-closed-content">Hidden body</AccordionContent>
	</AccordionItem>
</Accordion>

<Collapsible open={false}>
	<CollapsibleTrigger>Toggle panel</CollapsibleTrigger>
	<CollapsibleContent data-testid="collapsible-closed-content">Collapsed body</CollapsibleContent>
</Collapsible>

<div data-testid="zoned-date-picker">
	<DatePicker value={zonedDate} locale="en-US" />
</div>

<DotMatrixText data-testid="empty-dot-matrix" text="" label="" />

<Button data-testid="loading-busy-button" loading>Saving</Button>
<Button data-testid="caller-disabled-button" aria-disabled="true">Locked</Button>
