<script lang="ts">
import { ArrowRight, MessageCircle, Terminal } from "@lucide/svelte";
import { Badge, Button, Tabs, TabsContent, TabsList, TabsTrigger } from "coss-svelte";
import ChatDemo from "../chat-demo/ChatDemo.svelte";
import { CHAT_SCENARIOS, type ChatScenario } from "../chat-demo/chat-demo-state.js";
import ChatFeatures from "./ChatFeatures.svelte";
import ChatLayouts from "./ChatLayouts.svelte";
import ChatPreview from "./ChatPreview.svelte";
import ChatStatesSection from "./ChatStatesSection.svelte";

const ARCHITECTURE_AREAS = [
	{
		area: "Shell & timeline",
		description: "Scroll lock, bottom anchoring, Jump to latest pill, and unread dividers.",
		parts: ["Chat", "ChatConversation", "ChatDatePill", "ChatUnreadDivider", "createChatScroll"],
	},
	{
		area: "Messages & bubbles",
		description: "Incoming/outgoing grouping, avatar reservation, inline mentions, and timestamps.",
		parts: ["ChatMessage", "ChatBubble", "ChatMessageBubble", "ChatMessageText"],
	},
	{
		area: "Replies & quotes",
		description: "Action toolbar trigger, lifted source focus overlay, and quoted jump links.",
		parts: ["ChatMessageActionToolbar", "ChatReplyPreview", "ChatReplyReference"],
	},
	{
		area: "Reactions",
		description: "Quick emoji popover picker, reaction chips, and reactor inspection list.",
		parts: ["ChatReactionPicker", "ChatReactionChip", "ChatBubbleReactions"],
	},
	{
		area: "Status & presence",
		description: "Connection banners, delivery progression indicators, and live typing dots.",
		parts: ["ChatStatusBar", "ChatDeliveryIndicator", "ChatTypingIndicator"],
	},
	{
		area: "Long messages",
		description: "Sentence/paragraph-aware collapsing with Show more / Show less toggle.",
		parts: ["ChatCollapsibleMessage", "splitChatMessagePreview"],
	},
	{
		area: "Members & receipts",
		description: "Roster sections, role badges, and per-recipient read/delivery breakdowns.",
		parts: ["ChatMemberSection", "ChatMemberList", "ChatMessageInfo"],
	},
	{
		area: "Composer & triggers",
		description: "Adaptive contenteditable or textarea input, @ mentions, / or : autocomplete.",
		parts: ["Composer", "ComposerInput", "ComposerPopup", "ComposerSubmit"],
	},
] as const;

let conversationMode = $state<string>("group");
let demoOpen = $state(false);
let demoScenario = $state<ChatScenario>("conversation");
let demoRef = $state<{ selectScenario: (next: ChatScenario) => void } | null>(null);

function launchScenario(next: ChatScenario) {
	if (demoRef) {
		demoRef.selectScenario(next);
	} else {
		demoScenario = next;
		demoOpen = true;
	}
}
</script>

<ChatDemo bind:this={demoRef} bind:open={demoOpen} bind:scenario={demoScenario} />

<div class="mx-auto flex w-full max-w-[1440px] flex-col gap-20 px-4 py-12 sm:px-10 lg:gap-24 lg:py-16">
	<section class="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,30rem)] lg:gap-14">
		<div class="flex flex-col items-start gap-6">
			<Badge variant="secondary">First-party Svelte 5 + Bits UI</Badge>
			<div class="flex flex-col gap-4">
				<h1 class="max-w-xl font-heading font-semibold text-4xl tracking-tight sm:text-5xl">
					Chat interfaces built to live inside your product.
				</h1>
				<p class="max-w-lg text-muted-foreground text-lg leading-7">
					Composable primitives for timelines, replies, reactions, receipts, moderation drawers, and rich trigger-driven composers — styled for SvelteKit and built on Bits UI.
				</p>
			</div>

			<div class="flex flex-wrap items-center gap-3">
				<Button size="lg" onclick={() => launchScenario("conversation")}>
					<MessageCircle aria-hidden="true" />
					Open full demo
				</Button>
				<Button size="lg" variant="outline" href="/docs/chat">
					Read the docs
					<ArrowRight aria-hidden="true" />
				</Button>
			</div>

			<div class="mt-2 flex flex-col gap-2.5">
				<p class="font-medium text-muted-foreground text-xs uppercase tracking-wider">
					Explore all 15 drawer scenarios
				</p>
				<div class="flex flex-wrap gap-1.5">
					{#each CHAT_SCENARIOS as item (item.value)}
						<Button
							size="xs"
							variant={demoOpen && demoScenario === item.value ? "secondary" : "outline"}
							onclick={() => launchScenario(item.value)}
						>
							{item.label}
						</Button>
					{/each}
				</div>
			</div>
		</div>

		<div class="flex min-w-0 flex-col gap-4">
			<Tabs bind:value={conversationMode} class="items-center">
				<TabsList aria-label="Preview mode">
					<TabsTrigger value="group">Group</TabsTrigger>
					<TabsTrigger value="direct">Direct</TabsTrigger>
				</TabsList>
				<TabsContent value="group" class="mt-3 w-full">
					<ChatPreview />
				</TabsContent>
				<TabsContent value="direct" class="mt-3 w-full">
					<ChatPreview direct />
				</TabsContent>
			</Tabs>
		</div>
	</section>

	<section class="flex flex-col gap-8">
		<div class="mx-auto max-w-2xl text-center">
			<h2 class="font-heading font-semibold text-2xl sm:text-3xl">
				Every interaction detail considered
			</h2>
			<p class="mt-3 text-muted-foreground text-base leading-7">
				Try jumping to quoted replies, toggling emoji chips, mentioning teammates with @, retrying failed deliveries, and scrolling through date headers.
			</p>
		</div>
		<ChatFeatures />
	</section>

	<section class="flex flex-col gap-8">
		<div class="mx-auto max-w-2xl text-center">
			<h2 class="font-heading font-semibold text-2xl sm:text-3xl">
				Built for every conversation state
			</h2>
			<p class="mt-3 text-muted-foreground text-base leading-7">
				Loading skeletons, first-message onboarding, offline banners with draft preservation, load failures, and membership access states.
			</p>
		</div>
		<ChatStatesSection />
	</section>

	<section class="flex flex-col gap-8">
		<div class="mx-auto max-w-2xl text-center">
			<h2 class="font-heading font-semibold text-2xl sm:text-3xl">
				Fits the shape of your app
			</h2>
			<p class="mt-3 text-muted-foreground text-base leading-7">
				Compose the same primitives in a slide-over drawer, a side panel beside content, or a full-height channel view.
			</p>
		</div>
		<ChatLayouts onOpenDemo={() => launchScenario("conversation")} />
	</section>

	<section class="flex flex-col gap-8 rounded-2xl border bg-card p-6 sm:p-10">
		<div class="flex flex-col justify-between gap-4 border-border/60 border-b pb-6 sm:flex-row sm:items-end">
			<div>
				<p class="font-medium text-muted-foreground text-xs uppercase tracking-wider">
					Start building
				</p>
				<h2 class="mt-1 font-heading font-semibold text-2xl">
					Install once, compose anywhere
				</h2>
				<p class="mt-2 max-w-xl text-muted-foreground text-sm leading-6">
					Both the Chat primitive suite and the Composer primitive suite ship directly in <code class="font-mono text-foreground">coss-svelte</code> with full CSS tokens in <code class="font-mono text-foreground">@coss-svelte/theme</code>.
				</p>
			</div>
			<div class="flex flex-wrap gap-2">
				<Button variant="outline" size="sm" href="/docs/components/chat">Chat API</Button>
				<Button variant="outline" size="sm" href="/docs/components/composer">Composer API</Button>
				<Button size="sm" href="/docs/chat">
					Architecture guide
					<ArrowRight aria-hidden="true" />
				</Button>
			</div>
		</div>

		<div class="flex items-center gap-3 rounded-xl border bg-muted/40 px-4 py-3 font-mono text-xs sm:text-sm">
			<Terminal aria-hidden="true" class="size-4 shrink-0 text-muted-foreground" />
			<code class="min-w-0 flex-1 overflow-x-auto whitespace-nowrap">
				pnpm add coss-svelte @coss-svelte/theme bits-ui
			</code>
		</div>

		<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
			{#each ARCHITECTURE_AREAS as block (block.area)}
				<div class="flex flex-col gap-2 rounded-xl border bg-background p-4">
					<h3 class="font-medium text-sm">{block.area}</h3>
					<p class="text-muted-foreground text-xs leading-5">{block.description}</p>
					<div class="mt-auto flex flex-wrap gap-1 pt-2">
						{#each block.parts as part (part)}
							<span class="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground">
								{part}
							</span>
						{/each}
					</div>
				</div>
			{/each}
		</div>
	</section>
</div>
