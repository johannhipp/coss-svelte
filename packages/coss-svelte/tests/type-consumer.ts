import {
	type Button,
	type Calendar,
	type Chat,
	type ChatCollapsibleMessage,
	type ChatConversation,
	type ChatDeliveryIndicator,
	type ChatEmptyState,
	type ChatLoadingState,
	type ChatMemberList,
	type ChatMessage,
	type ChatMessageBubble,
	type ChatReactionChip,
	type ChatReactionPicker,
	type ChatReplyPreview,
	type ChatReplyReference,
	type ChatStatusBar,
	type ChatTypingIndicator,
	type Composer,
	type ComposerActionGroup,
	type ComposerActions,
	type ComposerInput,
	type ComposerItem,
	type ComposerList,
	type ComposerPopup,
	type ComposerStatus,
	type ComposerSubmit,
	type ComposerToken,
	type ComposerValue,
	type ContextMenu,
	type ContextMenuCheckboxItem,
	type ContextMenuGroup,
	type ContextMenuGroupLabel,
	type ContextMenuItem,
	type ContextMenuLinkItem,
	type ContextMenuPopup,
	type ContextMenuRadioGroup,
	type ContextMenuRadioItem,
	type ContextMenuSeparator,
	type ContextMenuShortcut,
	type ContextMenuSub,
	type ContextMenuSubPopup,
	type ContextMenuSubTrigger,
	type ContextMenuTrigger,
	cn,
	type Field,
	type NumberField,
	type NumberFieldDecrement,
	type NumberFieldGroup,
	type NumberFieldIncrement,
	type NumberFieldInput,
	type NumberFieldScrubArea,
} from "coss-svelte";
import { componentMetadata } from "coss-svelte/metadata";
import type { ComponentProps, Snippet } from "svelte";

type ButtonProps = ComponentProps<typeof Button>;
const buttonProps: ButtonProps = {
	variant: "primary",
	children: (() => {}) as Snippet,
};

// @ts-expect-error Button variants are a closed public union.
const invalidButtonProps: ButtonProps = { variant: "not-a-variant" };

type CalendarProps = ComponentProps<typeof Calendar>;
const calendarProps: CalendarProps = { type: "single" };
const fieldProps: ComponentProps<typeof Field> = { children: (() => {}) as Snippet };
type NumberFieldProps = ComponentProps<typeof NumberField>;
const numberFieldProps: NumberFieldProps = {
	value: null,
	size: "default",
	locale: "de-DE",
	format: { style: "unit", unit: "kilogram" },
	onValueChange: (_value, details) => {
		const reason: "input" | "increment" | "decrement" | "keyboard" | "wheel" | "scrub" | "reset" =
			details.reason;
		const previousValue: number | null = details.previousValue;
		const sourceEvent: Event | null = details.sourceEvent;
		void reason;
		void previousValue;
		void sourceEvent;
	},
	children: (() => {}) as Snippet,
};
const numberFieldGroupProps: ComponentProps<typeof NumberFieldGroup> = {
	ref: null,
	children: (() => {}) as Snippet,
};
const numberFieldInputProps: ComponentProps<typeof NumberFieldInput> = {
	ref: null,
	autocomplete: "off",
};
const numberFieldIncrementProps: ComponentProps<typeof NumberFieldIncrement> = {
	ref: null,
	"aria-label": "Add one",
};
const numberFieldDecrementProps: ComponentProps<typeof NumberFieldDecrement> = {
	ref: null,
	"aria-label": "Remove one",
};
const numberFieldScrubAreaProps: ComponentProps<typeof NumberFieldScrubArea> = {
	label: "Quantity",
	ref: null,
};

// @ts-expect-error Number Field sizes are a closed public union.
const invalidNumberFieldProps: NumberFieldProps = { size: "extra-large" };
// @ts-expect-error Number Field Input does not own form serialization.
const invalidNumberFieldInputProps: ComponentProps<typeof NumberFieldInput> = { name: "quantity" };
// @ts-expect-error Number Field Scrub Area requires its accessible label.
const invalidNumberFieldScrubAreaProps: ComponentProps<typeof NumberFieldScrubArea> = {};

type ContextMenuItemProps = ComponentProps<typeof ContextMenuItem>;
const contextMenuProps: ComponentProps<typeof ContextMenu> = {
	open: false,
	dir: "rtl",
	onOpenChange: (_open) => {},
	children: (() => {}) as Snippet,
};
const contextMenuTriggerProps: ComponentProps<typeof ContextMenuTrigger> = {
	ref: null,
	tabindex: 0,
	"aria-label": "File actions",
	children: (() => {}) as Snippet,
};
const contextMenuPopupProps: ComponentProps<typeof ContextMenuPopup> = {
	ref: null,
	side: "bottom",
	align: "center",
	sideOffset: 4,
	escapeKeydownBehavior: "defer-otherwise-close",
	portalProps: { to: "#context-portal", disabled: false },
	children: (() => {}) as Snippet,
};
const contextMenuItemProps: ContextMenuItemProps = {
	variant: "destructive",
	inset: true,
	closeOnSelect: false,
	onSelect: (_event) => {},
	children: (() => {}) as Snippet,
};
const contextMenuCheckboxItemProps: ComponentProps<typeof ContextMenuCheckboxItem> = {
	checked: false,
	indeterminate: true,
	variant: "switch",
	onCheckedChange: (_checked) => {},
	onIndeterminateChange: (_indeterminate) => {},
	children: (() => {}) as Snippet,
};
const contextMenuGroupProps: ComponentProps<typeof ContextMenuGroup> = {
	ref: null,
	children: (() => {}) as Snippet,
};
const contextMenuGroupLabelProps: ComponentProps<typeof ContextMenuGroupLabel> = {
	ref: null,
	inset: true,
	children: (() => {}) as Snippet,
};
const contextMenuRadioGroupProps: ComponentProps<typeof ContextMenuRadioGroup> = {
	value: "name",
	onValueChange: (_value) => {},
	children: (() => {}) as Snippet,
};
const contextMenuRadioItemProps: ComponentProps<typeof ContextMenuRadioItem> = {
	value: "date",
	children: (() => {}) as Snippet,
};
const contextMenuSeparatorProps: ComponentProps<typeof ContextMenuSeparator> = {
	ref: null,
};
const contextMenuShortcutProps: ComponentProps<typeof ContextMenuShortcut> = {
	ref: null,
	children: (() => {}) as Snippet,
};
const contextMenuSubProps: ComponentProps<typeof ContextMenuSub> = {
	open: false,
	onOpenChange: (_open) => {},
	children: (() => {}) as Snippet,
};
const contextMenuSubTriggerProps: ComponentProps<typeof ContextMenuSubTrigger> = {
	ref: null,
	openDelay: 100,
	children: (() => {}) as Snippet,
};
const contextMenuSubPopupProps: ComponentProps<typeof ContextMenuSubPopup> = {
	ref: null,
	side: "left",
	escapeKeydownBehavior: "close",
	portalProps: { disabled: true },
	children: (() => {}) as Snippet,
};

// @ts-expect-error Context Menu item variants are a closed public union.
const invalidContextMenuItemProps: ContextMenuItemProps = { variant: "warning" };

type ContextMenuLinkItemProps = ComponentProps<typeof ContextMenuLinkItem>;
const contextMenuLinkItemProps: ContextMenuLinkItemProps = {
	href: "/settings",
	target: "_blank",
	rel: "noreferrer",
	ref: null,
	children: (() => {}) as Snippet,
};
const contextMenuAnchorRef: ContextMenuLinkItemProps["ref"] = null;

// @ts-expect-error Context Menu Link Item requires an href.
const invalidContextMenuLinkItemProps: ContextMenuLinkItemProps = {};
const invalidContextMenuPortalContainer: ComponentProps<typeof ContextMenuPopup> = {
	// @ts-expect-error Context Menu portals expose Bits' exact to/disabled surface.
	portalProps: { container: "#context-portal" },
};
const invalidContextMenuPortalChildren: ComponentProps<typeof ContextMenuSubPopup> = {
	// @ts-expect-error Context Menu portals do not accept caller-owned children.
	portalProps: { children: (() => {}) as Snippet },
};
const invalidContextMenuPortalKeepMounted: ComponentProps<typeof ContextMenuPopup> = {
	// @ts-expect-error Context Menu portals do not expose a keepMounted alias.
	portalProps: { keepMounted: true },
};

const className: string = cn("cn-button", buttonProps.class, fieldProps.class);
const metadataName: string = componentMetadata.Button.name;

const composerValue: ComposerValue = [
	{ type: "text", text: "Hi " },
	{ type: "mention", id: "maya", label: "maya", trigger: "@" },
];
const composerProps: ComponentProps<typeof Composer> = {
	value: composerValue,
	layout: "adaptive",
	submitOnEnter: "desktop",
	children: (() => {}) as Snippet,
};
const composerInputProps: ComponentProps<typeof ComposerInput> = {
	mode: "editable",
	placeholder: "Message",
};
const composerPopupProps: ComponentProps<typeof ComposerPopup> = {
	side: "top",
	align: "start",
	portalProps: { disabled: true },
};
const composerListProps: ComponentProps<typeof ComposerList> = {};
const composerItemProps: ComponentProps<typeof ComposerItem> = {
	value: { id: "maya", label: "maya" },
};
const composerActionsProps: ComponentProps<typeof ComposerActions> = {};
const composerActionGroupProps: ComponentProps<typeof ComposerActionGroup> = { align: "end" };
const composerStatusProps: ComponentProps<typeof ComposerStatus> = {};
const composerSubmitProps: ComponentProps<typeof ComposerSubmit> = {
	variant: "primary",
	size: "icon-sm",
};
const composerTokenProps: ComponentProps<typeof ComposerToken> = {
	variant: "chip",
	token: { type: "mention", id: "maya", label: "maya", trigger: "@" },
};

// @ts-expect-error Composer layout is a closed public union.
const invalidComposerProps: ComponentProps<typeof Composer> = { layout: "floating" };

const chatProps: ComponentProps<typeof Chat> = { children: (() => {}) as Snippet };
const chatMessageProps: ComponentProps<typeof ChatMessage> = {
	side: "incoming",
	author: "Maya",
	text: "Hello @jordan",
	mentions: ["jordan"],
};
const chatBubbleProps: ComponentProps<typeof ChatMessageBubble> = {
	side: "outgoing",
	firstInGroup: true,
	animateEntrance: true,
	highlighted: false,
};
const chatDeliveryProps: ComponentProps<typeof ChatDeliveryIndicator> = {
	status: "read",
	label: "Read",
};
const chatCollapsibleProps: ComponentProps<typeof ChatCollapsibleMessage> = {
	text: "Long message",
	showMoreLabel: "Show more",
	showLessLabel: "Show less",
	side: "incoming",
};
const chatReactionChipProps: ComponentProps<typeof ChatReactionChip> = {
	emoji: "👍",
	count: 2,
	selected: true,
	label: "Thumbs up",
	onClick: () => {},
};
const chatReactionPickerProps: ComponentProps<typeof ChatReactionPicker> = {
	options: [{ emoji: "👍", label: "Thumbs up" }],
	selectedEmojis: [],
	triggerLabel: "React",
	triggerTooltip: "React",
	popupLabel: "Reactions",
	onSelect: () => {},
};
const chatReplyRefProps: ComponentProps<typeof ChatReplyReference> = {
	author: "Maya",
	preview: "Quoted",
};
const chatMemberListProps: ComponentProps<typeof ChatMemberList> = {
	members: [{ id: "maya", name: "Maya" }],
};
const chatEmptyProps: ComponentProps<typeof ChatEmptyState> = {
	title: "Empty",
	description: "No messages yet",
};
const chatLoadingProps: ComponentProps<typeof ChatLoadingState> = {
	label: "Loading",
};
const chatStatusProps: ComponentProps<typeof ChatStatusBar> = {
	title: "Offline",
	description: "Reconnecting",
};
const chatTypingProps: ComponentProps<typeof ChatTypingIndicator> = {
	label: "Maya is typing",
	visible: true,
};
type ChatConversationProps = ComponentProps<typeof ChatConversation>;
type ChatReplyPreviewProps = ComponentProps<typeof ChatReplyPreview>;

const invalidChatDeliveryProps: ComponentProps<typeof ChatDeliveryIndicator> = {
	// @ts-expect-error ChatDeliveryIndicator status is a closed union.
	status: "unknown",
	label: "Unknown",
};

void invalidChatDeliveryProps;
void chatProps;
void chatMessageProps;
void chatBubbleProps;
void chatDeliveryProps;
void chatCollapsibleProps;
void chatReactionChipProps;
void chatReactionPickerProps;
void chatReplyRefProps;
void chatMemberListProps;
void chatEmptyProps;
void chatLoadingProps;
void chatStatusProps;
void chatTypingProps;
void (null as ChatConversationProps | null);
void (null as ChatReplyPreviewProps | null);

void invalidComposerProps;
void composerProps;
void composerInputProps;
void composerPopupProps;
void composerListProps;
void composerItemProps;
void composerActionsProps;
void composerActionGroupProps;
void composerStatusProps;
void composerSubmitProps;
void composerTokenProps;

void invalidButtonProps;
void invalidNumberFieldProps;
void invalidNumberFieldInputProps;
void invalidNumberFieldScrubAreaProps;
void invalidContextMenuItemProps;
void invalidContextMenuLinkItemProps;
void invalidContextMenuPortalContainer;
void invalidContextMenuPortalChildren;
void invalidContextMenuPortalKeepMounted;
void calendarProps;
void contextMenuProps;
void contextMenuTriggerProps;
void contextMenuPopupProps;
void contextMenuItemProps;
void contextMenuCheckboxItemProps;
void contextMenuGroupProps;
void contextMenuGroupLabelProps;
void contextMenuLinkItemProps;
void contextMenuAnchorRef;
void contextMenuRadioGroupProps;
void contextMenuRadioItemProps;
void contextMenuSeparatorProps;
void contextMenuShortcutProps;
void contextMenuSubProps;
void contextMenuSubTriggerProps;
void contextMenuSubPopupProps;
void numberFieldProps;
void numberFieldGroupProps;
void numberFieldInputProps;
void numberFieldIncrementProps;
void numberFieldDecrementProps;
void numberFieldScrubAreaProps;
void className;
void metadataName;
