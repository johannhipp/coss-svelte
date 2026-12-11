<script lang="ts">
import { ArrowUp } from "@lucide/svelte";
import {
	Composer,
	ComposerActionGroup,
	ComposerActions,
	ComposerInput,
	ComposerItem,
	type ComposerItemValue,
	ComposerList,
	ComposerPopup,
	type ComposerQuery,
	ComposerSubmit,
	type ComposerTrigger,
	type ComposerValue,
	cn,
	Tooltip,
	TooltipPopup,
	TooltipTrigger,
} from "coss-svelte";
import type { Snippet } from "svelte";
import ChatMemberAvatar from "./ChatMemberAvatar.svelte";
import { searchEmoji } from "./chat-demo-emoji.js";
import { CHAT_MEMBERS, type MemberId } from "./chat-demo-state.js";

const hintId = $props.id();

let {
	class: className = "",
	value = $bindable<ComposerValue>([]),
	onValueChange,
	replyAuthor,
	placeholder = "Message the group…",
	showKeyboardHint = true,
	startAction,
	mentionMembers,
	onSend,
	inputRef = $bindable<HTMLElement | null>(null),
	notice = "",
	disabled = false,
}: {
	class?: string;
	value?: ComposerValue;
	onValueChange?: (next: ComposerValue) => void;
	replyAuthor?: string;
	placeholder?: string;
	showKeyboardHint?: boolean;
	startAction?: Snippet;
	mentionMembers: readonly MemberId[];
	onSend: () => void;
	inputRef?: HTMLElement | null;
	notice?: string;
	disabled?: boolean;
} = $props();

let touchInput = $state(false);
let emojiItems = $state<ComposerItemValue[]>([]);

$effect(() => {
	if (typeof window === "undefined") return;
	const mq = window.matchMedia("(pointer: coarse)");
	const sync = () => {
		touchInput = mq.matches;
	};
	sync();
	mq.addEventListener("change", sync);
	return () => mq.removeEventListener("change", sync);
});

function isMemberId(id: string): id is MemberId {
	return Object.hasOwn(CHAT_MEMBERS, id);
}

function mentionMatchesHandle(item: ComposerItemValue, query: string): boolean {
	return item.label.toLocaleLowerCase().startsWith(query.toLocaleLowerCase());
}

const triggers = $derived<ComposerTrigger[]>([
	{
		character: "@",
		filter: mentionMatchesHandle,
		items: mentionMembers.map((id) => ({
			id,
			label: CHAT_MEMBERS[id].handle,
		})),
	},
	{ character: ":", items: emojiItems, filter: null },
]);

function handleQueryChange(query: ComposerQuery | null) {
	emojiItems = query?.character === ":" ? searchEmoji(query.text) : [];
}

function omitButtonType(props: Record<string, unknown>): Record<string, unknown> {
	const { type: _type, ...rest } = props;
	return rest;
}
</script>

<div
	class={cn(
		"relative z-20 flex shrink-0 flex-col gap-2.5 px-4 pb-[max(1rem,env(safe-area-inset-bottom,0px))]",
		className
	)}
>
	<Composer
		class="[--composer-max-rows:4] data-disabled:opacity-50 max-md:data-[layout=adaptive]:not-data-multiline:px-1 max-md:[--composer-min-rows:1] md:[--composer-max-rows:6] md:[--composer-min-rows:2]"
		{disabled}
		layout="adaptive"
		submitOnEnter="desktop"
		{triggers}
		bind:value
		onQueryChange={handleQueryChange}
		onSubmit={() => onSend()}
		onValueChange={(next) => {
			onValueChange?.(next);
		}}
	>
		<ComposerInput
			bind:ref={inputRef}
			aria-describedby={showKeyboardHint && !touchInput ? hintId : undefined}
			aria-label="Message"
			class="max-md:px-2"
			placeholder={replyAuthor ? `Reply to ${replyAuthor}…` : placeholder}
		/>
		<ComposerPopup>
			<ComposerList>
				{#snippet children(items)}
					{#each items as item (item.id)}
						{#if item.type === "text"}
							<ComposerItem value={item}>
								<span class="shrink-0 text-xl leading-none">{item.text}</span>
								<span class="truncate text-muted-foreground">:{item.label}:</span>
							</ComposerItem>
						{:else if isMemberId(item.id)}
							<ComposerItem value={item}>
								<ChatMemberAvatar class="size-4 text-[0.5rem]" member={item.id} />
								<span class="min-w-0 truncate">{CHAT_MEMBERS[item.id].name}</span>
							</ComposerItem>
						{/if}
					{/each}
				{/snippet}
			</ComposerList>
		</ComposerPopup>
		<ComposerActions class="max-md:mx-1">
			{#if startAction}
				<ComposerActionGroup align="start">
					{@render startAction()}
				</ComposerActionGroup>
			{/if}
			<ComposerActionGroup align="end">
				<Tooltip>
					<TooltipTrigger>
						{#snippet child({ props })}
							{@const triggerAttrs = omitButtonType(props)}
							<ComposerSubmit
								{...triggerAttrs}
								aria-label="Send message"
								variant="primary"
								size="icon"
								class="rounded-full"
							>
								<ArrowUp aria-hidden="true" class="size-4 md:size-4.5" />
							</ComposerSubmit>
						{/snippet}
					</TooltipTrigger>
					<TooltipPopup side="bottom">Send message</TooltipPopup>
				</Tooltip>
			</ComposerActionGroup>
		</ComposerActions>
	</Composer>

	<div
		class={cn(
			(touchInput || !showKeyboardHint) && !notice
				? "sr-only"
				: "flex min-h-4 items-center justify-between px-1 text-muted-foreground text-xs",
			disabled && "opacity-50"
		)}
	>
		<span aria-live="polite" role="status">{notice}</span>
		{#if showKeyboardHint && !touchInput}
			<span class={notice ? "sr-only" : "ms-auto"} id={hintId}>
				Enter to send <span aria-hidden="true" class="px-1.5">/</span> Shift + Enter for a new line
			</span>
		{/if}
	</div>
</div>
