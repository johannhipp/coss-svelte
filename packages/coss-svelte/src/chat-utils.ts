import type { Snippet } from "svelte";

export {
	type ChatPopupDismissalOptions,
	createChatPopupDismissal,
} from "./internal/chat-popup-dismissal.svelte.js";
export {
	ChatScrollController,
	type ChatScrollOptions,
	type ChatScrollValue,
	createChatScroll,
} from "./internal/chat-scroll.svelte.js";
export { splitChatMessagePreview } from "./internal/split-chat-message-preview.js";

export type ChatMessageSide = "incoming" | "outgoing";
export type ChatDeliveryStatus = "sending" | "sent" | "delivered" | "read" | "failed";

export interface ChatMemberEntry {
	id: string;
	name: string;
	meta?: string;
	avatar?: Snippet;
	badges?: Snippet;
	action?: Snippet;
	dimmed?: boolean;
}

export interface ChatMessageInfoGroup {
	id: string;
	label: string;
	icon?: Snippet;
	members: readonly ChatMemberEntry[];
}

export interface ChatReactionOption {
	emoji: string;
	label: string;
}

export interface ChatReplyTarget {
	source: HTMLElement;
	width: number;
	firstInGroup: boolean;
}
