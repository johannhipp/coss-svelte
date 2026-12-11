<script lang="ts">
import { ArrowUpRight } from "@lucide/svelte";
import { Button, Tabs, TabsContent, TabsList, TabsTrigger } from "coss-svelte";
import ChatWindow from "./ChatWindow.svelte";
import SampleConversation from "./SampleConversation.svelte";

const LAYOUTS = [
	{ value: "drawer", label: "Drawer" },
	{ value: "side-panel", label: "Side panel" },
	{ value: "full-page", label: "Full page" },
] as const;

const SIDEBAR_BARS = ["w-24", "w-20", "w-28", "w-16", "w-22"] as const;

let { onOpenDemo }: { onOpenDemo: () => void } = $props();
let activeLayout = $state<string>("drawer");
</script>

{#snippet appSidebar()}
	<div aria-hidden="true" class="hidden w-40 shrink-0 flex-col gap-3 border-e p-4 sm:flex">
		<div class="mb-3 h-2.5 w-16 rounded-full bg-foreground/16"></div>
		{#each SIDEBAR_BARS as width (width)}
			<div class={`h-2 rounded-full bg-muted ${width}`}></div>
		{/each}
	</div>
{/snippet}

{#snippet appContent()}
	<div aria-hidden="true" class="flex min-w-0 flex-1 flex-col gap-4 p-6">
		<div class="h-3 w-40 rounded-full bg-foreground/16"></div>
		<div class="h-2 w-64 max-w-full rounded-full bg-muted"></div>
		<div class="mt-2 grid flex-1 grid-cols-2 gap-3">
			<div class="rounded-xl bg-muted/72"></div>
			<div class="rounded-xl bg-muted/72"></div>
			<div class="col-span-2 rounded-xl bg-muted/72"></div>
		</div>
	</div>
{/snippet}

<Tabs bind:value={activeLayout} class="gap-6">
	<div class="flex flex-wrap items-center justify-between gap-4">
		<TabsList aria-label="Chat layouts">
			{#each LAYOUTS as item (item.value)}
				<TabsTrigger value={item.value}>{item.label}</TabsTrigger>
			{/each}
		</TabsList>
		<Button variant="outline" onclick={onOpenDemo}>
			Open a real drawer
			<ArrowUpRight aria-hidden="true" />
		</Button>
	</div>

	<TabsContent value="drawer">
		<div class="relative flex h-[32rem] overflow-hidden rounded-2xl border bg-background shadow-lg/5">
			{@render appSidebar()}
			{@render appContent()}
			<div aria-hidden="true" class="absolute inset-0 bg-foreground/4"></div>
			<ChatWindow class="absolute inset-3 rounded-xl border shadow-lg sm:start-auto sm:w-80">
				<SampleConversation />
			</ChatWindow>
		</div>
	</TabsContent>

	<TabsContent value="side-panel">
		<div class="relative flex h-[32rem] overflow-hidden rounded-2xl border bg-background shadow-lg/5">
			{@render appSidebar()}
			<div class="hidden min-w-0 flex-1 md:flex">
				{@render appContent()}
			</div>
			<ChatWindow class="w-full border-s md:w-80">
				<SampleConversation />
			</ChatWindow>
		</div>
	</TabsContent>

	<TabsContent value="full-page">
		<div class="relative flex h-[32rem] overflow-hidden rounded-2xl border bg-background shadow-lg/5">
			{@render appSidebar()}
			<ChatWindow title="Product team" subtitle="Maya, Jordan, Alex, and you" class="flex-1">
				<div class="mx-auto flex min-h-0 w-full max-w-xl flex-1 flex-col">
					<SampleConversation />
				</div>
			</ChatWindow>
		</div>
	</TabsContent>
</Tabs>
