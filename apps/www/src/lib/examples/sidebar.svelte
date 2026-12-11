<script lang="ts">
import ChevronDown from "@lucide/svelte/icons/chevron-down";
import FileText from "@lucide/svelte/icons/file-text";
import Folder from "@lucide/svelte/icons/folder";
import Inbox from "@lucide/svelte/icons/inbox";
import LayoutDashboard from "@lucide/svelte/icons/layout-dashboard";
import Plus from "@lucide/svelte/icons/plus";
import Settings from "@lucide/svelte/icons/settings";
import Sparkles from "@lucide/svelte/icons/sparkles";
import User from "@lucide/svelte/icons/user";
import Users from "@lucide/svelte/icons/users";
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
	Kbd,
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarGroup,
	SidebarGroupAction,
	SidebarGroupContent,
	SidebarGroupLabel,
	SidebarHeader,
	SidebarInput,
	SidebarInset,
	SidebarMenu,
	SidebarMenuAction,
	SidebarMenuBadge,
	SidebarMenuButton,
	SidebarMenuItem,
	SidebarMenuSkeleton,
	SidebarMenuSub,
	SidebarMenuSubButton,
	SidebarMenuSubItem,
	SidebarProvider,
	SidebarRail,
	SidebarSeparator,
	SidebarTrigger,
} from "coss-svelte";

const workspaceItems = [
	{ id: "overview", label: "Overview", icon: LayoutDashboard },
	{ id: "inbox", label: "Inbox", icon: Inbox, badge: "4" },
	{ id: "team", label: "Team", icon: Users, hasAction: true },
	{ id: "settings", label: "Settings", icon: Settings },
] as const;

const projectSubItems = [
	{ id: "design-system", label: "Design System" },
	{ id: "chat-ui", label: "Chat UI" },
	{ id: "analytics", label: "Analytics" },
] as const;

const resourceItems = [
	{ id: "changelog", label: "Changelog" },
	{ id: "documentation", label: "Documentation" },
] as const;

let open = $state(true);
let projectsOpen = $state(true);
let query = $state("");
let activeId = $state("overview");
let variant = $state<"sidebar" | "inset" | "floating">("sidebar");
let collapsible = $state<"icon" | "offcanvas">("icon");
let side = $state<"left" | "right">("left");
let customBookmarks = $state<string[]>([]);
let teamQuickAdds = $state(0);

let normalizedQuery = $derived(query.trim().toLowerCase());
let filteredWorkspace = $derived(
	workspaceItems.filter((item) => item.label.toLowerCase().includes(normalizedQuery))
);
let filteredProjects = $derived(
	projectSubItems.filter((item) => item.label.toLowerCase().includes(normalizedQuery))
);
let filteredResources = $derived(
	resourceItems.filter((item) => item.label.toLowerCase().includes(normalizedQuery))
);
let activeLabel = $derived(
	workspaceItems.find((item) => item.id === activeId)?.label ??
		projectSubItems.find((item) => item.id === activeId)?.label ??
		resourceItems.find((item) => item.id === activeId)?.label ??
		customBookmarks.find((label) => `bookmark:${label}` === activeId) ??
		"Overview"
);

function addBookmark() {
	const nextLabel = `Saved view ${customBookmarks.length + 1}`;
	customBookmarks = [...customBookmarks, nextLabel];
	activeId = `bookmark:${nextLabel}`;
}
</script>

<SidebarProvider
	bind:open
	class="h-full min-h-0 rounded-none border-0"
	style="--sidebar-width: 14.5rem;"
>
	<Sidebar {side} {variant} {collapsible} label="Workspace navigation">
		<SidebarHeader>
			<SidebarMenu>
				<SidebarMenuItem>
					<SidebarMenuButton
						size="lg"
						tooltip="Acme Studio"
						onclick={() => {
							activeId = "overview";
						}}
					>
						<span
							class="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground"
						>
							<Sparkles class="size-4" />
						</span>
						<span class="font-semibold text-sm">Acme Studio</span>
					</SidebarMenuButton>
				</SidebarMenuItem>
			</SidebarMenu>
			<SidebarInput bind:value={query} placeholder="Filter navigation..." aria-label="Filter navigation" />
		</SidebarHeader>

		<SidebarContent>
			<SidebarGroup>
				<SidebarGroupLabel>Workspace</SidebarGroupLabel>
				<SidebarGroupContent>
					<SidebarMenu>
						{#each filteredWorkspace as item (item.id)}
							{@const Icon = item.icon}
							<SidebarMenuItem>
								<SidebarMenuButton
									isActive={activeId === item.id}
									tooltip={item.label}
									onclick={() => {
										activeId = item.id;
									}}
								>
									<Icon />
									<span>{item.label}</span>
								</SidebarMenuButton>
								{#if "badge" in item && item.badge}
									<SidebarMenuBadge>{item.badge}</SidebarMenuBadge>
								{/if}
								{#if "hasAction" in item && item.hasAction}
									<SidebarMenuAction
										showOnHover
										aria-label="Invite teammate"
										onclick={() => {
											teamQuickAdds += 1;
											activeId = "team";
										}}
									>
										<Plus />
									</SidebarMenuAction>
								{/if}
							</SidebarMenuItem>
						{/each}

						{#if !normalizedQuery || filteredProjects.length > 0 || "projects".includes(normalizedQuery)}
							<Collapsible bind:open={projectsOpen}>
								<SidebarMenuItem>
									<CollapsibleTrigger
										class="cn-sidebar-menu-button w-full"
										aria-label="Toggle Projects submenu"
									>
										<Folder class="size-4 shrink-0" />
										<span class="flex-1 truncate text-start">Projects</span>
										<ChevronDown class="size-4 shrink-0" />
									</CollapsibleTrigger>
									<CollapsibleContent>
										<SidebarMenuSub>
											{#each filteredProjects as sub (sub.id)}
												<SidebarMenuSubItem>
													<SidebarMenuSubButton
														href="#preview"
														isActive={activeId === sub.id}
														onclick={(event) => {
															event.preventDefault();
															activeId = sub.id;
														}}
													>
														<span>{sub.label}</span>
													</SidebarMenuSubButton>
												</SidebarMenuSubItem>
											{/each}
										</SidebarMenuSub>
									</CollapsibleContent>
								</SidebarMenuItem>
							</Collapsible>
						{/if}
					</SidebarMenu>
				</SidebarGroupContent>
			</SidebarGroup>

			<SidebarSeparator />

			<SidebarGroup>
				<SidebarGroupLabel>Resources</SidebarGroupLabel>
				<SidebarGroupAction aria-label="Add bookmark" onclick={addBookmark}>
					<Plus />
				</SidebarGroupAction>
				<SidebarGroupContent>
					<SidebarMenu>
						{#each filteredResources as item (item.id)}
							<SidebarMenuItem>
								<SidebarMenuButton
									isActive={activeId === item.id}
									tooltip={item.label}
									onclick={() => {
										activeId = item.id;
									}}
								>
									<FileText />
									<span>{item.label}</span>
								</SidebarMenuButton>
							</SidebarMenuItem>
						{/each}
						{#each customBookmarks as label (label)}
							<SidebarMenuItem>
								<SidebarMenuButton
									isActive={activeId === `bookmark:${label}`}
									tooltip={label}
									onclick={() => {
										activeId = `bookmark:${label}`;
									}}
								>
									<FileText />
									<span>{label}</span>
								</SidebarMenuButton>
							</SidebarMenuItem>
						{/each}
					</SidebarMenu>
				</SidebarGroupContent>
			</SidebarGroup>
		</SidebarContent>

		<SidebarFooter>
			<SidebarMenu>
				<SidebarMenuItem>
					<SidebarMenuButton
						tooltip="Maya Lin"
						onclick={() => {
							activeId = "settings";
						}}
					>
						<User />
						<span>Maya Lin</span>
					</SidebarMenuButton>
				</SidebarMenuItem>
			</SidebarMenu>
		</SidebarFooter>

		<SidebarRail />
	</Sidebar>

	<SidebarInset>
		<header class="flex flex-wrap items-center justify-between gap-2 border-b border-border px-3 py-2">
			<div class="flex items-center gap-2">
				<SidebarTrigger />
				<span class="font-medium text-foreground text-sm">{activeLabel}</span>
				<Kbd class="hidden sm:inline-flex">⌘B</Kbd>
			</div>

			<div class="flex flex-wrap items-center gap-1 text-xs">
				<button
					type="button"
					class="rounded-md border border-border px-2 py-1 font-medium text-foreground hover:bg-muted"
					onclick={() => {
						collapsible = collapsible === "icon" ? "offcanvas" : "icon";
					}}
				>
					Mode: {collapsible}
				</button>
				<button
					type="button"
					class="rounded-md border border-border px-2 py-1 font-medium text-foreground hover:bg-muted"
					onclick={() => {
						variant =
							variant === "sidebar" ? "inset" : variant === "inset" ? "floating" : "sidebar";
					}}
				>
					Variant: {variant}
				</button>
				<button
					type="button"
					class="rounded-md border border-border px-2 py-1 font-medium text-foreground hover:bg-muted"
					onclick={() => {
						side = side === "left" ? "right" : "left";
					}}
				>
					Side: {side}
				</button>
			</div>
		</header>

		<div class="flex flex-1 flex-col gap-3 overflow-auto p-4">
			<div class="rounded-lg border border-border bg-card p-3">
				<p class="font-medium text-foreground text-sm">{activeLabel}</p>
				<p class="mt-1 text-muted-foreground text-xs">
					State: {open ? "expanded" : "collapsed"} · Bookmarks: {customBookmarks.length} · Invites: {teamQuickAdds}
				</p>
			</div>

			<div class="rounded-lg border border-border bg-card p-3">
				<p class="mb-2 font-medium text-muted-foreground text-xs">Skeleton preview</p>
				<SidebarMenuSkeleton showIcon width="68%" />
				<SidebarMenuSkeleton showIcon width="48%" />
			</div>
		</div>
	</SidebarInset>
</SidebarProvider>
