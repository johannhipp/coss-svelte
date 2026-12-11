<script lang="ts">
import { ArrowRight, ArrowUpRight, Check, Copy, MessagesSquare } from "@lucide/svelte";
import { Badge, Button, Tabs, TabsContent, TabsList, TabsTrigger } from "coss-svelte";
import ChatDemo from "../chat-demo/ChatDemo.svelte";
import { CHAT_SCENARIOS, type ChatScenario } from "../chat-demo/chat-demo-state.js";
import ChatFeatures from "./ChatFeatures.svelte";
import ChatLayouts from "./ChatLayouts.svelte";
import ChatPreview from "./ChatPreview.svelte";
import ChatStatesSection from "./ChatStatesSection.svelte";

const COMPONENT_MAP = [
	{ area: "Conversation", components: ["ChatConversation", "createChatScroll"] },
	{
		area: "Messages",
		components: ["ChatMessage", "ChatMessageText", "ChatCollapsibleMessage"],
	},
	{
		area: "Composer",
		components: ["Composer", "ComposerInput", "ComposerPopup", "ComposerSubmit"],
	},
	{
		area: "Actions",
		components: ["ChatMessageActionToolbar", "ChatReactionPicker", "ChatReactionChip"],
	},
	{
		area: "Replies",
		components: ["ChatReplyReference", "ChatReplyPreview"],
	},
	{
		area: "Timeline",
		components: ["ChatDatePill", "ChatUnreadDivider", "ChatTypingIndicator"],
	},
	{
		area: "Delivery",
		components: ["ChatDeliveryIndicator", "ChatMessageInfo"],
	},
	{
		area: "States",
		components: ["ChatEmptyState", "ChatLoadingState", "ChatStatusBar"],
	},
] as const;

const DRAWER_STATE_SCENARIOS = CHAT_SCENARIOS.filter(({ value }) => value !== "conversation");

let conversationMode = $state<string>("direct");
let demoOpen = $state(false);
let demoScenario = $state<ChatScenario>("conversation");
let copiedCommand = $state<string | null>(null);
let copyResetTimer: ReturnType<typeof setTimeout> | undefined;
let demoRef = $state<{ selectScenario: (next: ChatScenario) => void } | null>(null);

$effect(() => {
	return () => {
		if (copyResetTimer !== undefined) clearTimeout(copyResetTimer);
	};
});

function launchScenario(next: ChatScenario) {
	if (demoRef) {
		demoRef.selectScenario(next);
	} else {
		demoScenario = next;
		demoOpen = true;
	}
}

async function copyInstallCommand(command: string) {
	try {
		await navigator.clipboard.writeText(command);
		copiedCommand = command;
		if (copyResetTimer !== undefined) clearTimeout(copyResetTimer);
		copyResetTimer = setTimeout(() => {
			if (copiedCommand === command) copiedCommand = null;
		}, 1800);
	} catch {
		// Ignore clipboard permission failures.
	}
}
</script>

{#snippet installCommand(command: string)}
	{@const isCopied = copiedCommand === command}
	<Button
		class="max-w-full min-w-0 justify-between gap-3 font-normal text-muted-foreground"
		variant="outline"
		aria-label={isCopied ? "Install command copied" : `Copy command: ${command}`}
		onclick={() => copyInstallCommand(command)}
	>
		<code class="min-w-0 truncate font-mono text-xs">
			<span aria-hidden="true" class="me-2 opacity-50">$</span>
			{command}
		</code>
		{#if isCopied}
			<Check aria-hidden="true" />
		{:else}
			<Copy aria-hidden="true" />
		{/if}
	</Button>
{/snippet}

<ChatDemo bind:this={demoRef} bind:open={demoOpen} bind:scenario={demoScenario} />

<div class="w-full">
	<section class="docs-container grid items-center gap-12 py-14 md:grid-cols-2 md:gap-14 md:py-20 lg:gap-24">
		<div class="flex min-w-0 flex-col items-start">
			<Badge
				variant="outline"
				class="mb-6 h-7 gap-1.5 rounded-full px-2.5 text-xs shadow-xs/5"
			>
				<MessagesSquare aria-hidden="true" class="size-3.5" />
				Chat UI
			</Badge>
			<h1 class="font-bold font-heading text-5xl leading-none tracking-tight lg:text-6xl xl:text-7xl">
				Make room
				<br />
				for conversation.
			</h1>
			<p class="mt-6 max-w-md text-pretty text-lg text-muted-foreground">
				Chat components for Svelte 5 with replies, reactions, mentions, and delivery states built
				in. Install the package or copy the registry source.
			</p>
			<div class="mt-8 flex flex-wrap gap-2.5">
				<Button size="lg" onclick={() => launchScenario("conversation")}>
					Open the full demo
					<ArrowUpRight aria-hidden="true" />
				</Button>
				<Button size="lg" variant="outline" href="/docs/chat">
					Read the docs
				</Button>
			</div>
			<div class="mt-5 w-full max-w-full">
				{@render installCommand("pnpm add coss-svelte @coss-svelte/theme bits-ui")}
			</div>
			<p class="mt-8 text-muted-foreground text-xs">
				Built with Svelte 5, Bits UI, and Tailwind CSS
			</p>
		</div>

		<div class="mx-auto w-full max-w-md min-w-0">
			<Tabs bind:value={conversationMode} class="gap-5">
				<TabsList aria-label="Preview mode" class="self-center">
					<TabsTrigger value="direct">Direct message</TabsTrigger>
					<TabsTrigger value="group">Group chat</TabsTrigger>
				</TabsList>
				<TabsContent value="direct">
					<ChatPreview direct />
				</TabsContent>
				<TabsContent value="group">
					<ChatPreview />
				</TabsContent>
			</Tabs>
		</div>
	</section>

	<section aria-labelledby="chat-features" class="border-t bg-muted/24">
		<div class="docs-container py-14 md:py-20">
			<div class="mb-10 max-w-xl">
				<h2
					id="chat-features"
					class="font-bold font-heading text-3xl tracking-tight md:text-4xl lg:text-5xl"
				>
					Every part of a conversation
				</h2>
				<p class="mt-3 text-muted-foreground">
					Each tile below is the real component. Click, hover, and type to try it.
				</p>
			</div>
			<ChatFeatures />
		</div>
	</section>

	<section aria-labelledby="chat-states" class="border-t">
		<div class="docs-container py-14 md:py-20">
			<div class="mb-10 max-w-xl">
				<h2
					id="chat-states"
					class="font-bold font-heading text-3xl tracking-tight md:text-4xl lg:text-5xl"
				>
					Ready for when things go wrong
				</h2>
				<p class="mt-3 text-muted-foreground">
					Loading, empty, offline, errors, and lost access. Recovery actions respect whether the
					member can still access the chat.
				</p>
			</div>
			<ChatStatesSection />
			<div
				class="mt-8 flex flex-wrap justify-center gap-2"
				aria-label="Explore drawer states"
			>
				{#each DRAWER_STATE_SCENARIOS as item (item.value)}
					<Button
						variant={demoOpen && demoScenario === item.value ? "secondary" : "outline"}
						size="xs"
						onclick={() => launchScenario(item.value)}
					>
						{item.label}
					</Button>
				{/each}
			</div>
		</div>
	</section>

	<section aria-labelledby="chat-layouts" class="border-t bg-muted/24">
		<div class="docs-container py-14 md:py-20">
			<div class="mb-10 max-w-xl">
				<h2
					id="chat-layouts"
					class="font-bold font-heading text-3xl tracking-tight md:text-4xl lg:text-5xl"
				>
					Fits wherever you need it
				</h2>
				<p class="mt-3 text-muted-foreground">
					The same components work in a drawer, a side panel, or a full page.
				</p>
			</div>
			<ChatLayouts onOpenDemo={() => launchScenario("conversation")} />
		</div>
	</section>

	<section aria-labelledby="chat-build" class="border-t">
		<div class="docs-container grid gap-12 py-14 md:grid-cols-[2fr_3fr] md:py-20">
			<div class="flex min-w-0 flex-col items-start">
				<h2
					id="chat-build"
					class="font-bold font-heading text-3xl tracking-tight md:text-4xl lg:text-5xl"
				>
					Start building
				</h2>
				<p class="mt-3 text-muted-foreground">
					Install the components from <code class="font-mono text-foreground text-xs">coss-svelte</code>,
					or copy the source from the registry. Your app supplies messages, persistence, and permissions.
				</p>
				<div class="mt-6 flex w-full max-w-md flex-col gap-2">
					{@render installCommand("pnpm add coss-svelte @coss-svelte/theme bits-ui")}
					{@render installCommand("curl -fsSL /r/chat.json -o chat.json")}
				</div>
				<div class="mt-6 flex flex-wrap items-center gap-2">
					<Button variant="outline" href="/docs/chat">
						Read the docs
						<ArrowRight aria-hidden="true" />
					</Button>
					<Button variant="ghost" size="sm" href="/docs/components/chat">Chat API</Button>
					<Button variant="ghost" size="sm" href="/docs/components/composer">Composer API</Button>
				</div>
			</div>
			<dl class="grid gap-x-8 gap-y-6 sm:grid-cols-2">
				{#each COMPONENT_MAP as item (item.area)}
					<div class="border-t pt-4">
						<dt class="font-medium text-sm">{item.area}</dt>
						<dd class="mt-2 flex flex-wrap gap-x-3 gap-y-1">
							{#each item.components as component (component)}
								<code class="font-mono text-muted-foreground text-xs">{component}</code>
							{/each}
						</dd>
					</div>
				{/each}
			</dl>
		</div>
	</section>
</div>
