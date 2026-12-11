<script lang="ts">
import ContentPage from "$lib/components/docs/content-page.svelte";
import { getContentMarkdown } from "$lib/docs/markdown.js";

const markdown = getContentMarkdown("chat");

const toc = [
	{ href: "#overview", title: "Overview" },
	{ href: "#installation", title: "Installation" },
	{ href: "#architecture", title: "Architecture" },
	{ href: "#scroll-and-popups", title: "Scroll & Popups" },
	{ href: "#composer-and-triggers", title: "Composer & Triggers" },
	{ href: "#components", title: "Components" },
];

const installSnippet = "pnpm add coss-svelte @coss-svelte/theme bits-ui";

const closeScript = ["</", "script>"].join("");
const usageSnippet = `<script lang="ts">
import {
	Chat,
	ChatConversation,
	ChatDatePill,
	ChatDeliveryIndicator,
	ChatMessage,
	ChatTypingIndicator,
	Composer,
	ComposerActions,
	ComposerActionGroup,
	ComposerInput,
	ComposerSubmit,
	type ComposerValue,
	createChatScroll,
	getComposerText,
} from "coss-svelte";

let draft = $state<ComposerValue>([]);
let messages = $state([
	{ id: 1, own: false, author: "Maya Chen", text: "Ready for a quick review?" },
]);

const scroll = createChatScroll({ itemCount: () => messages.length });

function send() {
	const text = getComposerText(draft).trim();
	if (!text) return;
	scroll.atBottom = true;
	messages = [...messages, { id: Date.now(), own: true, author: "You", text }];
	draft = [];
}
${closeScript}

<Chat class="h-[32rem]">
	<ChatConversation {scroll} label="Messages">
		<ChatDatePill>Today</ChatDatePill>
		{#each messages as msg (msg.id)}
			<ChatMessage side={msg.own ? "outgoing" : "incoming"} author={msg.author}>
				{msg.text}
			</ChatMessage>
		{/each}
		<ChatTypingIndicator label="Maya is typing" visible={false} />
	</ChatConversation>

	<Composer layout="adaptive" submitOnEnter="desktop" bind:value={draft} onSubmit={send}>
		<ComposerInput placeholder="Message Maya…" />
		<ComposerActions>
			<ComposerActionGroup align="end">
				<ComposerSubmit aria-label="Send message">Send</ComposerSubmit>
			</ComposerActionGroup>
		</ComposerActions>
	</Composer>
</Chat>`;
</script>

{#snippet chatDescription()}
	A complete first-party Svelte 5 chat kit: timeline shell, message bubbles, focused reply
	overlays, reaction chips, delivery indicators, receipts, and an adaptive trigger-driven
	composer.
{/snippet}

<svelte:head>
	<title>Chat - coss-svelte</title>
	<meta
		name="description"
		content="Architecture, installation, scroll/popup primitives, and composer triggers for building Chat UI with coss-svelte."
	/>
</svelte:head>

<ContentPage
	title="Chat"
	description="A complete first-party Svelte 5 chat kit: timeline shell, message bubbles, focused reply overlays, reaction chips, delivery indicators, receipts, and an adaptive trigger-driven composer."
	descriptionContent={chatDescription}
	{markdown}
	{toc}
>
	<div class="docs-intro-flow">
		<section id="overview" class="grid scroll-mt-20 gap-4">
			<h2 class="font-semibold text-2xl">Overview</h2>
			<p class="text-muted-foreground leading-7">
				Chat UI pairs two composable primitive families in <code class="font-mono text-foreground">coss-svelte</code>:
				the <a class="font-medium text-foreground underline underline-offset-4" href="/docs/components/chat">Chat</a>
				timeline components and the
				<a class="font-medium text-foreground underline underline-offset-4" href="/docs/components/composer">Composer</a>
				input system. Both are built natively with Svelte 5 runes and Bits UI primitives — no
				imperative React bridges or external state libraries.
			</p>
			<p class="text-muted-foreground leading-7">
				Explore the live
				<a class="font-medium text-foreground underline underline-offset-4" href="/chat">Chat UI showcase</a>
				with Group/Direct playback, inline bento demos, and the 15-scenario drawer.
			</p>
		</section>

		<section id="installation" class="grid scroll-mt-20 gap-4">
			<h2 class="font-semibold text-2xl">Installation</h2>
			<p class="text-muted-foreground leading-7">
				Install the package, shared theme CSS, and Bits UI peer dependency:
			</p>
			<pre class="overflow-x-auto rounded-lg border bg-muted/40 p-4 font-mono text-xs leading-6"><code>{installSnippet}</code></pre>
		</section>

		<section id="architecture" class="grid scroll-mt-20 gap-4">
			<h2 class="font-semibold text-2xl">Architecture</h2>
			<p class="text-muted-foreground leading-7">
				Every conversation screen composes primitives across eight focused layers:
			</p>
			<ul class="grid list-disc gap-2 pl-5 text-muted-foreground leading-7">
				<li>
					<strong class="text-foreground">Shell &amp; timeline</strong> — <code class="font-mono">Chat</code>,
					<code class="font-mono">ChatConversation</code>, <code class="font-mono">ChatDatePill</code>,
					<code class="font-mono">ChatUnreadDivider</code>, and <code class="font-mono">ChatJumpToLatestButton</code>.
				</li>
				<li>
					<strong class="text-foreground">Messages &amp; bubbles</strong> — <code class="font-mono">ChatMessage</code>,
					<code class="font-mono">ChatBubble</code>, <code class="font-mono">ChatMessageBubble</code>, and
					<code class="font-mono">ChatMessageText</code> (with mention emphasis).
				</li>
				<li>
					<strong class="text-foreground">Replies &amp; quotes</strong> — <code class="font-mono">ChatMessageActionToolbar</code>,
					<code class="font-mono">ChatReplyPreview</code> (lifted overlay focus), and <code class="font-mono">ChatReplyReference</code>.
				</li>
				<li>
					<strong class="text-foreground">Reactions</strong> — <code class="font-mono">ChatReactionPicker</code>,
					<code class="font-mono">ChatReactionChip</code>, and <code class="font-mono">ChatBubbleReactions</code>.
				</li>
				<li>
					<strong class="text-foreground">States &amp; presence</strong> — <code class="font-mono">ChatStatusBar</code>,
					<code class="font-mono">ChatDeliveryIndicator</code>, <code class="font-mono">ChatTypingIndicator</code>,
					<code class="font-mono">ChatLoadingState</code>, and <code class="font-mono">ChatEmptyState</code>.
				</li>
				<li>
					<strong class="text-foreground">Long messages &amp; receipts</strong> — <code class="font-mono">ChatCollapsibleMessage</code>,
					<code class="font-mono">ChatMemberSection</code>, <code class="font-mono">ChatMemberList</code>, and
					<code class="font-mono">ChatMessageInfo</code>.
				</li>
			</ul>
			<pre class="overflow-x-auto rounded-lg border bg-muted/40 p-4 font-mono text-xs leading-6"><code>{usageSnippet}</code></pre>
		</section>

		<section id="scroll-and-popups" class="grid scroll-mt-20 gap-4">
			<h2 class="font-semibold text-2xl">Scroll &amp; Popups</h2>
			<p class="text-muted-foreground leading-7">
				Use <code class="font-mono text-foreground">createChatScroll(&#123; itemCount, paused &#125;)</code> to preserve
				reading position when scrolling up, track new incoming messages, and reveal the
				jump-to-latest control. Pass <code class="font-mono text-foreground">paused: () =&gt; true</code> whenever a reply
				overlay or nested drawer is open, then call <code class="font-mono text-foreground">scroll.updatePosition()</code> on exit.
			</p>
			<p class="text-muted-foreground leading-7">
				Use <code class="font-mono text-foreground">createChatPopupDismissal</code> inside custom message overlays so pointer
				interactions and escape keys dismiss cleanly without closing outer drawers unexpectedly.
			</p>
		</section>

		<section id="composer-and-triggers" class="grid scroll-mt-20 gap-4">
			<h2 class="font-semibold text-2xl">Composer &amp; Triggers</h2>
			<p class="text-muted-foreground leading-7">
				Pass structured <code class="font-mono text-foreground">triggers</code> (<code class="font-mono">@</code> mentions,
				<code class="font-mono">/</code> commands, <code class="font-mono">:</code> emoji) to
				<code class="font-mono text-foreground">Composer</code> and bind <code class="font-mono text-foreground">ComposerValue</code>.
				Use <code class="font-mono text-foreground">layout="adaptive"</code> to switch smoothly between a compact inline
				pill row and an expanded multi-line compose area.
			</p>
		</section>

		<section id="components" class="grid scroll-mt-20 gap-4">
			<h2 class="font-semibold text-2xl">Components</h2>
			<div class="flex flex-wrap gap-4">
				<a class="font-medium text-foreground underline underline-offset-4" href="/chat">
					Open interactive Chat UI showcase
				</a>
				<a class="font-medium text-foreground underline underline-offset-4" href="/docs/components/chat">
					Chat API Reference
				</a>
				<a class="font-medium text-foreground underline underline-offset-4" href="/docs/components/composer">
					Composer API Reference
				</a>
			</div>
		</section>
	</div>
</ContentPage>
