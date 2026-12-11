<script lang="ts">
import {
	Avatar,
	AvatarFallback,
	Chat,
	ChatConversation,
	ChatDatePill,
	ChatDeliveryIndicator,
	ChatMessage,
	ChatMessageActionToolbar,
	ChatReactionChip,
	ChatReactionPicker,
	ChatTypingIndicator,
	Composer,
	ComposerActionGroup,
	ComposerActions,
	ComposerInput,
	ComposerSubmit,
	type ComposerValue,
	createChatScroll,
	getComposerText,
} from "coss-svelte";

interface ExampleMessage {
	id: number;
	own: boolean;
	author: string;
	initials: string;
	text: string;
	time: string;
	animate?: boolean;
	reactions: { emoji: string; count: number; selected: boolean }[];
}

const reactionOptions = [
	{ emoji: "👍", label: "Thumbs up" },
	{ emoji: "❤️", label: "Heart" },
	{ emoji: "🎉", label: "Celebrate" },
];

let draft = $state<ComposerValue>([]);
let messages = $state<ExampleMessage[]>([
	{
		id: 1,
		own: false,
		author: "Casey",
		initials: "C",
		text: "The same chat components can live directly in a page. Try reacting or sending a message.",
		time: "10:42",
		reactions: [{ emoji: "👍", count: 2, selected: false }],
	},
	{
		id: 2,
		own: true,
		author: "You",
		initials: "Y",
		text: "Looks clean and fits right inside any bounded panel.",
		time: "10:43",
		reactions: [],
	},
]);

const scroll = createChatScroll({
	itemCount: () => messages.length,
});

function toggleReaction(messageId: number, emoji: string) {
	messages = messages.map((message) => {
		if (message.id !== messageId) return message;
		const existing = message.reactions.find((item) => item.emoji === emoji);
		if (!existing) {
			return {
				...message,
				reactions: [...message.reactions, { emoji, count: 1, selected: true }],
			};
		}
		const nextCount = existing.selected ? existing.count - 1 : existing.count + 1;
		return {
			...message,
			reactions:
				nextCount <= 0
					? message.reactions.filter((item) => item.emoji !== emoji)
					: message.reactions.map((item) =>
							item.emoji === emoji ? { ...item, count: nextCount, selected: !item.selected } : item
						),
		};
	});
}

function handleSubmit(value: ComposerValue) {
	const text = getComposerText(value).trim();
	if (!text) return;
	scroll.atBottomRef.current = true;
	messages = [
		...messages,
		{
			id: messages.length + 1,
			own: true,
			author: "You",
			initials: "Y",
			text,
			time: "Now",
			animate: true,
			reactions: [],
		},
	];
	draft = [];
}
</script>

<Chat aria-label="Inline chat example" class="h-96 w-full max-w-lg rounded-xl border bg-popover">
	<ChatConversation {scroll} label="Inline conversation" jumpLabel="Jump to latest">
		<div class="space-y-4 pt-4">
			<ChatDatePill>Today</ChatDatePill>
			{#each messages as message (message.id)}
				<ChatMessage
					side={message.own ? "outgoing" : "incoming"}
					author={message.author}
					text={message.text}
					animateEntrance={Boolean(message.animate)}
				>
					{#snippet avatar()}
						<Avatar aria-hidden="true" class="size-7 text-xs">
							<AvatarFallback>{message.initials}</AvatarFallback>
						</Avatar>
					{/snippet}
					{#snippet actions()}
						<ChatMessageActionToolbar
							side={message.own ? "outgoing" : "incoming"}
							toolbarLabel="Message actions"
						>
							{#snippet reactionPicker(toolbarEl)}
								<ChatReactionPicker
									inToolbar
									options={reactionOptions}
									selectedEmojis={message.reactions.filter((r) => r.selected).map((r) => r.emoji)}
									triggerLabel="Add reaction"
									triggerTooltip="React"
									popupLabel="Choose a reaction"
									popupAnchor={toolbarEl}
									popupAlign={message.own ? "start" : "end"}
									onSelect={(emoji) => toggleReaction(message.id, emoji)}
								/>
							{/snippet}
						</ChatMessageActionToolbar>
					{/snippet}
					{#snippet reactions()}
						{#if message.reactions.length > 0}
							{#each message.reactions as reaction (reaction.emoji)}
								<ChatReactionChip
									emoji={reaction.emoji}
									count={reaction.count}
									selected={reaction.selected}
									label={`Toggle ${reaction.emoji} reaction (${reaction.count})`}
									onClick={() => toggleReaction(message.id, reaction.emoji)}
								/>
							{/each}
						{/if}
					{/snippet}
					{#snippet footer()}
						<span>{message.time}</span>
						{#if message.own}
							<ChatDeliveryIndicator status="read" label="Read" />
						{/if}
					{/snippet}
				</ChatMessage>
			{/each}
			<ChatTypingIndicator label="Casey is typing…" visible={false} />
		</div>
	</ChatConversation>
	<div class="flex shrink-0 flex-col gap-2 px-4 pb-4">
		<Composer bind:value={draft} submitOnEnter="desktop" onSubmit={handleSubmit}>
			<ComposerInput mode="textarea" aria-label="Inline message" placeholder="Write a message…" />
			<ComposerActions>
				<ComposerActionGroup align="end">
					<ComposerSubmit aria-label="Send message" size="icon-sm" />
				</ComposerActionGroup>
			</ComposerActions>
		</Composer>
	</div>
</Chat>
