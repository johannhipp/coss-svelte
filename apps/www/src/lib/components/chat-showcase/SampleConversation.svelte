<script lang="ts">
import {
	ChatCollapsibleMessage,
	ChatConversation,
	ChatDeliveryIndicator,
	ChatMessage,
	ChatMessageText,
	type ComposerValue,
	cn,
	createChatScroll,
	getComposerText,
} from "coss-svelte";
import { type Snippet, untrack } from "svelte";
import ChatDemoComposer from "../chat-demo/ChatDemoComposer.svelte";
import ChatMemberAvatar from "../chat-demo/ChatMemberAvatar.svelte";
import ChatTimelineState from "../chat-demo/ChatTimelineState.svelte";
import { CHAT_MEMBERS, MENTION_HANDLES, type MemberId } from "../chat-demo/chat-demo-state.js";

type SampleMessage = { id: number; author: MemberId; text: string };

const SAMPLE_MESSAGES: SampleMessage[] = [
	{ id: 1, author: "maya", text: "The new onboarding flow is up for review." },
	{ id: 2, author: "jordan", text: "Looks great. The empty state is lovely." },
	{ id: 3, author: "you", text: "Agreed. Let’s ship it on Friday." },
];

let {
	banner,
	disabled = false,
	empty = false,
	focusComposer = false,
	notice = "",
}: {
	banner?: Snippet;
	disabled?: boolean;
	empty?: boolean;
	focusComposer?: boolean;
	notice?: string;
} = $props();

let draft = $state<ComposerValue>([]);
let messages = $state<SampleMessage[]>(untrack(() => (empty ? [] : [...SAMPLE_MESSAGES])));
let inputEl = $state<HTMLElement | null>(null);
let nextId = SAMPLE_MESSAGES.length + 1;

const scroll = createChatScroll({ itemCount: () => messages.length });

$effect(() => {
	if (focusComposer && !disabled) {
		inputEl?.focus({ preventScroll: true });
	}
});

function handleSend() {
	const text = getComposerText(draft).trim();
	if (!text || disabled) return;
	const id = nextId++;
	scroll.atBottom = true;
	messages = [...messages, { id, author: "you", text }];
	draft = [];
}
</script>

{@render banner?.()}

<ChatConversation
	{scroll}
	label="Messages"
	jumpLabel="Jump to latest"
	contentClassName={messages.length === 0 ? "flex min-h-full flex-col" : undefined}
>
	{#if messages.length === 0}
		<ChatTimelineState
			scenario="empty"
			joined
			memberCount={3}
			onRecover={() => {}}
			onJoin={() => {}}
		/>
	{:else}
		<div class="flex flex-col pt-4">
			{#each messages as message, index (message.id)}
				{@const own = message.author === "you"}
				{@const previous = messages[index - 1]}
				{@const grouped = previous?.author === message.author}
				{@const groupEnd = messages[index + 1]?.author !== message.author}
				<div
					class={cn(
						index > 0 && (grouped ? (previous?.author === "you" ? "pt-3" : "pt-1") : "pt-5")
					)}
				>
					<ChatMessage
						side={own ? "outgoing" : "incoming"}
						author={CHAT_MEMBERS[message.author].name}
						animateEntrance={message.id > SAMPLE_MESSAGES.length}
						{grouped}
					>
						{#snippet avatar()}
							<ChatMemberAvatar member={message.author} />
						{/snippet}
						{#snippet footer()}
							{#if groupEnd || own}
								<time>10:42</time>
								{#if own}
									<ChatDeliveryIndicator status="read" label="Read" />
								{/if}
							{/if}
						{/snippet}
						<ChatCollapsibleMessage
							text={message.text}
							side={own ? "outgoing" : "incoming"}
							showMoreLabel="Show more"
							showLessLabel="Show less"
						>
							{#snippet renderText(content)}
								<ChatMessageText text={content} mentions={MENTION_HANDLES} />
							{/snippet}
						</ChatCollapsibleMessage>
					</ChatMessage>
				</div>
			{/each}
		</div>
	{/if}
</ChatConversation>

<ChatDemoComposer
	bind:inputRef={inputEl}
	mentionMembers={["maya", "jordan", "alex"]}
	{notice}
	{disabled}
	bind:value={draft}
	onSend={handleSend}
/>
