<script lang="ts">
import { MessageCircle } from "@lucide/svelte";
import { Button, Tabs, TabsContent, TabsList, TabsTrigger } from "coss-svelte";
import ChatWindow from "./ChatWindow.svelte";
import SampleConversation from "./SampleConversation.svelte";

const LAYOUTS = [
	{ value: "drawer", label: "Drawer" },
	{ value: "side-panel", label: "Side panel" },
	{ value: "full-page", label: "Full page" },
] as const;

let { onOpenDemo }: { onOpenDemo: () => void } = $props();
let activeLayout = $state<string>("drawer");
</script>

<Tabs bind:value={activeLayout} class="flex flex-col items-center gap-6">
	<TabsList aria-label="Chat layouts" class="max-w-full overflow-x-auto">
		{#each LAYOUTS as item (item.value)}
			<TabsTrigger value={item.value}>{item.label}</TabsTrigger>
		{/each}
	</TabsList>

	<div class="w-full max-w-4xl">
		<TabsContent value="drawer">
			<div class="grid min-h-[28rem] overflow-hidden rounded-2xl border bg-background shadow-lg/5 md:grid-cols-[1fr_22rem]">
				<div class="flex flex-col justify-between gap-6 border-border/60 p-6 md:border-e md:p-8">
					<div>
						<p class="font-medium text-muted-foreground text-xs uppercase tracking-wider">
							Slide-over drawer
						</p>
						<h3 class="mt-2 font-heading font-semibold text-xl">
							Keep the conversation adjacent to your page
						</h3>
						<p class="mt-2 text-muted-foreground text-sm leading-6">
							Launch chat from an event detail, record, or project without navigating away. Nested Drawers handle Group Details and Message Info cleanly on both desktop and mobile.
						</p>
					</div>
					<div class="flex flex-wrap gap-3">
						<Button onclick={onOpenDemo}>
							<MessageCircle aria-hidden="true" />
							Open chat drawer
						</Button>
					</div>
				</div>
				<ChatWindow class="h-[28rem]">
					<SampleConversation />
				</ChatWindow>
			</div>
		</TabsContent>

		<TabsContent value="side-panel">
			<div class="grid min-h-[28rem] overflow-hidden rounded-2xl border bg-background shadow-lg/5 md:grid-cols-[1fr_22rem]">
				<div class="hidden flex-col justify-between gap-4 border-border/60 border-e p-6 md:flex">
					<div>
						<div class="h-4 w-28 rounded bg-muted"></div>
						<div class="mt-3 h-7 w-56 rounded bg-muted"></div>
						<div class="mt-6 grid gap-3">
							<div class="h-20 rounded-xl border bg-muted/40 p-3">
								<div class="h-3 w-32 rounded bg-muted"></div>
								<div class="mt-2 h-3 w-48 rounded bg-muted/70"></div>
							</div>
							<div class="h-20 rounded-xl border bg-muted/40 p-3">
								<div class="h-3 w-24 rounded bg-muted"></div>
								<div class="mt-2 h-3 w-40 rounded bg-muted/70"></div>
							</div>
						</div>
					</div>
					<p class="text-muted-foreground text-xs">
						Bounded workspace pane beside a live conversation rail.
					</p>
				</div>
				<ChatWindow class="h-[28rem]">
					<SampleConversation />
				</ChatWindow>
			</div>
		</TabsContent>

		<TabsContent value="full-page">
			<div class="overflow-hidden rounded-2xl border bg-background shadow-lg/5">
				<ChatWindow title="Product team" subtitle="Maya, Jordan, Alex, and you" class="h-[28rem]">
					<SampleConversation />
				</ChatWindow>
			</div>
		</TabsContent>
	</div>
</Tabs>
