import { componentMetadata, componentParts } from "coss-svelte/metadata";

/**
 * Curated API prose and defaults. Type strings and binding facts are generated
 * from the packaged declarations by scripts/build-api-reference.mjs.
 *
 * @typedef {{ default?: string; description: string }} CuratedProp
 * @typedef {{
 *   description: string;
 *   ownProps: Record<string, CuratedProp>;
 *   signatureProps?: string[];
 * }} ApiContract
 */

/** @type {Record<string, { description: string; status: string }>} */
const metadataByName = componentMetadata;

/** @type {Record<string, string[]>} */
const partsByName = componentParts;

const implementedElements = new Set(
	Object.keys(metadataByName).flatMap((name) =>
		metadataByName[name].status === "deferred" ? [] : [name, ...(partsByName[name] ?? [])]
	)
);

/** @type {Record<string, string[]>} */
const customPropsByElement = {
	Accordion: ["type", "value", "items"],
	AccordionContent: ["forceMount"],
	AlertDialog: ["open", "trigger", "title", "description"],
	Autocomplete: ["type", "value", "open", "options", "placeholder"],
	AutocompleteInput: ["showTrigger", "triggerProps"],
	Avatar: ["src", "alt", "fallback"],
	Badge: ["variant"],
	Breadcrumb: ["items"],
	Button: ["variant", "size", "href", "type", "loading", "disabled"],
	Calendar: ["type", "value"],
	Chat: ["ref"],
	ChatBubble: ["ref", "align", "variant", "grouped"],
	ChatBubbleReactions: ["ref"],
	ChatCollapsibleMessage: [
		"text",
		"showMoreLabel",
		"showLessLabel",
		"side",
		"maxPreviewLength",
		"defaultOpen",
		"open",
		"onOpenChange",
		"renderText",
	],
	ChatConversation: [
		"ref",
		"scroll",
		"label",
		"jumpLabel",
		"jumpContent",
		"contentClassName",
		"overlay",
		"inactive",
		"live",
	],
	ChatDatePill: ["ref"],
	ChatDeliveryIndicator: ["status", "label"],
	ChatEmptyState: ["title", "description", "icon"],
	ChatJumpToLatestButton: ["label"],
	ChatLoadingState: ["label"],
	ChatMemberList: ["ref", "members"],
	ChatMemberSection: ["label", "heading", "members"],
	ChatMessage: [
		"ref",
		"side",
		"author",
		"authorContent",
		"avatar",
		"grouped",
		"lifted",
		"text",
		"mentions",
		"actions",
		"reactions",
		"footer",
		"bubble",
		"bubbleRef",
		"bubbleClass",
		"animateEntrance",
		"highlighted",
		"onAnimationComplete",
	],
	ChatMessageActionToolbar: [
		"side",
		"toolbarLabel",
		"reactionPicker",
		"onReply",
		"replyLabel",
		"replyTooltip",
		"menuChildren",
		"moreLabel",
		"moreTooltip",
		"menuTriggerRef",
	],
	ChatMessageAvatar: ["ref"],
	ChatMessageBubble: [
		"ref",
		"side",
		"firstInGroup",
		"animateEntrance",
		"highlighted",
		"onAnimationComplete",
	],
	ChatMessageContent: ["ref"],
	ChatMessageFooter: ["ref"],
	ChatMessageHeader: ["ref"],
	ChatMessageInfo: ["message", "metadata", "groups"],
	ChatMessageLayout: ["ref", "align"],
	ChatMessageText: ["text", "mentions"],
	ChatReactionChip: [
		"animateEntrance",
		"emoji",
		"count",
		"selected",
		"label",
		"onClick",
		"reactorContent",
		"reactorLabel",
		"popupAlign",
	],
	ChatReactionPicker: [
		"inToolbar",
		"options",
		"selectedEmojis",
		"triggerLabel",
		"triggerTooltip",
		"popupLabel",
		"popupAlign",
		"popupAnchor",
		"onSelect",
	],
	ChatReplyPreview: [
		"target",
		"side",
		"avatar",
		"author",
		"replyLabel",
		"cancelLabel",
		"dismissReason",
		"active",
		"onCancel",
		"onExitComplete",
	],
	ChatReplyReference: ["author", "preview"],
	ChatStatusBar: ["title", "description", "action"],
	ChatTypingIndicator: ["ref", "label", "visible"],
	ChatUnreadDivider: ["ref"],
	Checkbox: ["id", "checked", "indeterminate", "label"],
	CheckboxGroup: ["label"],
	Collapsible: ["open", "title"],
	CollapsibleContent: ["forceMount"],
	Combobox: ["type", "value", "open", "options", "placeholder"],
	ComboboxInput: ["showTrigger", "triggerProps"],
	Command: ["value", "items", "placeholder", "label"],
	CommandDialog: ["open"],
	CommandGroup: ["forceMount"],
	CommandInput: ["value"],
	Composer: [
		"ref",
		"value",
		"defaultValue",
		"triggers",
		"layout",
		"disabled",
		"readOnly",
		"submitDisabled",
		"allowEmpty",
		"submitOnEnter",
		"submitOnEmptySuggestions",
		"name",
		"as",
		"onValueChange",
		"onSubmit",
		"onQueryChange",
		"onAction",
	],
	ComposerActionGroup: ["ref", "align"],
	ComposerActions: ["ref"],
	ComposerInput: ["ref", "mode", "placeholder", "rows", "tokenVariant", "renderToken"],
	ComposerItem: ["ref", "value", "disabled"],
	ComposerList: ["ref", "id"],
	ComposerPopup: ["ref", "anchor", "side", "align", "sideOffset", "alignOffset", "portalProps"],
	ComposerStatus: ["ref"],
	ComposerSubmit: ["ref", "variant", "size", "disabled"],
	ComposerToken: ["variant", "token", "icon"],
	DotMatrixText: [
		"text",
		"dot",
		"gap",
		"color",
		"motion",
		"duration",
		"stagger",
		"playing",
		"label",
	],
	ContextMenu: ["open", "dir"],
	ContextMenuCheckboxItem: [
		"checked",
		"indeterminate",
		"variant",
		"disabled",
		"closeOnSelect",
		"textValue",
	],
	ContextMenuGroupLabel: ["inset"],
	ContextMenuItem: ["variant", "inset", "disabled", "closeOnSelect", "textValue"],
	ContextMenuLinkItem: [
		"href",
		"target",
		"rel",
		"download",
		"hreflang",
		"referrerpolicy",
		"variant",
		"inset",
		"disabled",
		"closeOnSelect",
		"textValue",
	],
	ContextMenuPopup: [
		"side",
		"sideOffset",
		"align",
		"alignOffset",
		"collisionPadding",
		"loop",
		"preventScroll",
		"forceMount",
		"escapeKeydownBehavior",
		"interactOutsideBehavior",
		"portalProps",
	],
	ContextMenuRadioGroup: ["value"],
	ContextMenuRadioItem: ["value", "disabled", "closeOnSelect", "textValue"],
	ContextMenuSub: ["open"],
	ContextMenuSubPopup: [
		"side",
		"sideOffset",
		"align",
		"alignOffset",
		"collisionPadding",
		"loop",
		"forceMount",
		"escapeKeydownBehavior",
		"interactOutsideBehavior",
		"portalProps",
	],
	ContextMenuSubTrigger: ["inset", "disabled", "textValue", "openDelay"],
	ContextMenuTrigger: ["disabled"],
	DatePicker: ["value", "open", "locale", "label", "previousMonthLabel", "nextMonthLabel"],
	Dialog: ["open", "trigger", "title", "description"],
	DialogPopup: ["portalProps"],
	Drawer: ["open", "trigger", "title", "description"],
	DrawerPopup: ["position", "portalProps"],
	Field: ["id", "label", "description", "error", "required", "disabled", "invalid"],
	FieldLabel: ["required", "for"],
	Fieldset: ["legend", "description"],
	GroupSeparator: ["orientation"],
	Input: ["type", "value"],
	InputGroupAddon: ["align"],
	InputGroupInput: ["type"],
	Menu: ["open", "items", "label"],
	MenuPopup: ["portalProps"],
	MenuItem: ["variant"],
	MenuSub: ["open"],
	Meter: ["value", "min", "max", "label", "style"],
	NumberField: [
		"ref",
		"defaultValue",
		"value",
		"min",
		"max",
		"step",
		"smallStep",
		"largeStep",
		"locale",
		"format",
		"label",
		"size",
		"id",
		"name",
		"form",
		"required",
		"disabled",
		"readonly",
		"invalid",
		"allowWheelScrub",
		"onValueChange",
		"onValueCommit",
	],
	NumberFieldDecrement: ["ref"],
	NumberFieldGroup: ["ref"],
	NumberFieldIncrement: ["ref"],
	NumberFieldInput: ["ref"],
	NumberFieldScrubArea: ["label", "ref"],
	OTPField: ["value", "length", "name", "required", "disabled", "onComplete"],
	Pagination: ["page", "pages", "count", "perPage"],
	PaginationLink: ["isActive"],
	PaginationNext: ["href"],
	PaginationPrevious: ["href"],
	Popover: ["open", "label"],
	PopoverPopup: ["portalProps"],
	PreviewCard: ["href", "label", "title", "description"],
	PreviewCardPopup: ["portalProps"],
	Progress: ["value", "min", "max", "label"],
	RadioGroup: ["value", "label", "options", "orientation"],
	ScrollAreaScrollbar: ["orientation"],
	Select: ["type", "value", "open", "options", "placeholder"],
	SelectPopup: ["portalProps"],
	Separator: ["orientation"],
	Sheet: ["open", "side", "trigger", "title", "description"],
	SheetPopup: ["side", "portalProps"],
	Sidebar: [
		"items",
		"label",
		"mobileTitle",
		"mobileDescription",
		"side",
		"variant",
		"collapsible",
		"state",
	],
	SidebarGroupAction: ["type"],
	SidebarInput: ["value"],
	SidebarMenuAction: ["type", "showOnHover"],
	SidebarMenuButton: ["href", "type", "isActive", "size", "variant", "tooltip"],
	SidebarMenuSkeleton: ["showIcon", "width"],
	SidebarProvider: [
		"defaultOpen",
		"open",
		"onOpenChange",
		"openMobile",
		"onOpenMobileChange",
		"mobileBreakpoint",
		"keyboardShortcut",
		"cookieName",
		"cookieMaxAge",
	],
	SidebarRail: ["type"],
	SidebarTrigger: ["type"],
	Slider: ["type", "value", "min", "max", "step"],
	Spinner: ["label"],
	Switch: ["id", "checked", "label"],
	TableHead: ["scope"],
	Tabs: ["value", "tabs"],
	Toast: ["title", "description", "open", "dismissible", "closeLabel", "ondismiss"],
	Toggle: ["pressed"],
	ToggleGroup: ["type", "value", "items"],
	Toolbar: ["orientation"],
	ToolbarGroup: ["type", "value"],
	ToolbarSeparator: ["orientation"],
	Tooltip: ["label", "tip"],
	TooltipPopup: ["portalProps"],
	AlertDialogPopup: ["portalProps"],
	AutocompletePopup: ["portalProps"],
	ComboboxPopup: ["portalProps"],
	CommandDialogPopup: ["portalProps"],
};

/** @type {Record<string, CuratedProp>} */
const propMetadata = {
	align: {
		default: '"inline-start"',
		description: "Positions the addon within an input group.",
	},
	alt: {
		description: "Accessible text for the avatar image.",
	},
	checked: {
		default: "false",
		description: "Checked state for the control. Bind with `bind:checked` when supported.",
	},
	collapsible: {
		default: '"offcanvas"',
		description: "Controls how the sidebar collapses.",
	},
	count: {
		description: "Total item count used to calculate pagination.",
	},
	closeLabel: {
		default: '"Dismiss notification"',
		description: "Accessible label for the toast dismiss button.",
	},
	defaultOpen: {
		default: "true",
		description: "Initial open state for the sidebar provider.",
	},
	defaultValue: {
		default: "null",
		description: "Initial value and the captured native form-reset baseline.",
	},
	description: {
		default: '""',
		description: "Supporting text rendered by the component's built-in fallback layout.",
	},
	dismissible: {
		default: "true",
		description: "Shows a dismiss button that hides the toast when activated.",
	},
	dir: {
		default: '"ltr"',
		description: "Sets logical keyboard navigation, placement, and chevron direction.",
	},
	disabled: {
		default: "false",
		description: "Disables interaction with the control.",
	},
	error: {
		default: '""',
		description: "Validation message rendered by the field fallback layout.",
	},
	escapeKeydownBehavior: {
		description: "Controls which nested dismissible layer handles Escape.",
	},
	fallback: {
		default: '""',
		description: "Text shown when the avatar image is unavailable.",
	},
	forceMount: {
		description: "Keeps content mounted while closed so transitions can complete.",
	},
	form: {
		description: "Associates the control with a form elsewhere in the document.",
	},
	format: {
		default: "{}",
		description: "Formats the committed display value with `Intl.NumberFormat`.",
	},
	href: {
		default: '""',
		description: "Renders the component as a link target when provided.",
	},
	id: {
		description: "ID forwarded to the form control.",
	},
	indeterminate: {
		default: "false",
		description: "Displays the checkbox in an indeterminate state.",
	},
	interactOutsideBehavior: {
		default: '"close"',
		description: "Controls how this floating layer responds to an outside pointer interaction.",
	},
	isActive: {
		default: "false",
		description: "Marks the item as the current or selected navigation target.",
	},
	items: {
		default: "[]",
		description: "Items rendered by the component's built-in fallback composition.",
	},
	label: {
		default: '""',
		description: "Accessible label or fallback visible label for the control.",
	},
	legend: {
		default: '""',
		description: "Legend text rendered by the fieldset fallback layout.",
	},
	length: {
		default: "6",
		description: "Number of one-time-code cells to render.",
	},
	largeStep: {
		default: "10",
		description: "Increment used by PageUp/PageDown and Shift+Arrow keys.",
	},
	loading: {
		default: "false",
		description: "Shows the loading indicator and disables the button.",
	},
	max: {
		default: "100",
		description: "Maximum value for the control.",
	},
	min: {
		default: "0",
		description: "Minimum value for the control.",
	},
	name: {
		description: "Serializes the invariant numeric value through a hidden form control.",
	},
	open: {
		default: "false",
		description: "Open state for the popup or disclosure. Bind with `bind:open`.",
	},
	ondismiss: {
		description: "Called after the toast is dismissed.",
	},
	onValueChange: {
		description:
			"Runs after each accepted numeric value change with its reason, previous value, and source event.",
	},
	onValueCommit: {
		description:
			"Runs once when a semantic input, keyboard, pointer, wheel, scrub, or reset transaction commits.",
	},
	onComplete: {
		description: "Runs once when every one-time-code cell contains a character.",
	},
	options: {
		default: "[]",
		description: "Options rendered by the component's built-in fallback composition.",
	},
	orientation: {
		default: '"horizontal"',
		description: "Layout direction for the component.",
	},
	page: {
		default: "2",
		description: "Current page. Bind with `bind:page`.",
	},
	pages: {
		default: "5",
		description: "Total number of pages to render when count is not provided.",
	},
	perPage: {
		description: "Items per page used with count to calculate page totals.",
	},
	placeholder: {
		default: '"Search"',
		description: "Placeholder text shown by the built-in input.",
	},
	previousMonthLabel: {
		default: '"Previous month"',
		description: "Accessible label for the previous-month navigation button.",
	},
	nextMonthLabel: {
		default: '"Next month"',
		description: "Accessible label for the next-month navigation button.",
	},
	pressed: {
		default: "false",
		description: "Pressed state for the toggle. Bind with `bind:pressed`.",
	},
	required: {
		default: "false",
		description: "Marks the field or label as required.",
	},
	readonly: {
		default: "false",
		description: "Keeps the input focusable while preventing value changes.",
	},
	ref: {
		default: "null",
		description: "Bindable reference to the visible text input.",
	},
	scope: {
		default: '"col"',
		description: "Scope attribute forwarded to the table header cell.",
	},
	showIcon: {
		default: "false",
		description: "Shows the icon placeholder in the sidebar skeleton row.",
	},
	showOnHover: {
		default: "false",
		description: "Only reveals the menu action when the parent item is hovered or focused.",
	},
	showTrigger: {
		default: "false",
		description: "Shows a trigger button beside the input.",
	},
	smallStep: {
		default: "0.1",
		description: "Fine-grained increment used by Alt+Arrow keys.",
	},
	side: {
		default: '"right"',
		description: "Side from which the surface appears.",
	},
	size: {
		default: '"default"',
		description: "Size variant for the component.",
	},
	src: {
		default: '""',
		description: "Image source for the avatar.",
	},
	state: {
		description: "Visual state used by the sidebar fallback layout.",
	},
	step: {
		default: "1",
		description: "Increment used when changing slider values.",
	},
	style: {
		default: '""',
		description: "Inline style forwarded to the rendered element.",
	},
	tabs: {
		default: '["Overview", "Details"]',
		description: "Tab labels rendered by the built-in fallback layout.",
	},
	tip: {
		default: '"Tooltip"',
		description: "Fallback tooltip content.",
	},
	title: {
		default: '""',
		description: "Title text rendered by the component's built-in fallback layout.",
	},
	trigger: {
		default: '"Open"',
		description: "Fallback trigger text rendered when custom children are not provided.",
	},
	triggerProps: {
		default: "{}",
		description: "Props forwarded to the optional trigger button.",
	},
	type: {
		default: '"button"',
		description: "Behavior, selection, or HTML type passed to the underlying control.",
	},
	value: {
		default: '""',
		description: "Current value for the component. Bind with `bind:value` when supported.",
	},
	allowWheelScrub: {
		default: "false",
		description: "Allows focused wheel gestures to change the number.",
	},
	alignOffset: {
		default: "0",
		description: "Offsets the popup from its preferred alignment in pixels.",
	},
	closeOnSelect: {
		default: "true",
		description: "Closes the context menu after the item is selected.",
	},
	download: {
		description: "Forwards the anchor download attribute to a link item.",
	},
	hreflang: {
		description: "Declares the language of a link item's destination.",
	},
	inset: {
		default: "false",
		description: "Adds leading space so the item aligns with rows that render an indicator.",
	},
	invalid: {
		default: "false",
		description: "Marks the component invalid independently of parse validity.",
	},
	loop: {
		default: "true",
		description: "Wraps keyboard focus from the last menu item to the first and back.",
	},
	locale: {
		default: '"en-US"',
		description: "Locale used for deterministic numeric parsing and formatting.",
	},
	openDelay: {
		default: "100",
		description: "Delays pointer-triggered submenu opening by this many milliseconds.",
	},
	portalProps: {
		default: "{}",
		description:
			"Configures the exact Bits Portal target (`to`) or renders inline when `disabled`.",
	},
	preventScroll: {
		default: "true",
		description: "Locks document scrolling while the root popup is open.",
	},
	referrerpolicy: {
		description: "Controls referrer information sent when a link item is followed.",
	},
	rel: {
		description: "Describes the relationship between a link item and its destination.",
	},
	sideOffset: {
		default: "2",
		description: "Sets the distance between the pointer anchor and popup in pixels.",
	},
	target: {
		description: "Chooses the browsing context used by a link item.",
	},
	textValue: {
		description: "Provides plain text for keyboard typeahead when item content is complex.",
	},
	variant: {
		default: '"default"',
		description: "Visual variant for the component.",
	},
};

/** @type {Record<string, Record<string, Partial<CuratedProp>>>} */
const propOverridesByElement = {
	Accordion: { type: { default: '"single"' } },
	AccordionContent: { forceMount: { default: "true" } },
	AlertDialog: { trigger: { default: '"Open alert dialog"' } },
	Autocomplete: { type: { default: '"single"' } },
	Badge: { variant: { default: '"neutral"' } },
	Calendar: { type: { default: '"single"' }, value: { default: undefined } },
	Combobox: { placeholder: { default: '"Choose"' }, type: { default: '"single"' } },
	ComboboxInput: { showTrigger: { default: "true" } },
	Command: { label: { default: '"Command menu"' }, placeholder: { default: '"Type a command"' } },
	ContextMenuCheckboxItem: {
		checked: { default: "false" },
		indeterminate: { default: "false" },
		variant: { default: '"default"' },
	},
	ContextMenuItem: {
		variant: { default: '"default"' },
	},
	ContextMenuLinkItem: {
		href: { default: undefined },
		variant: { default: '"default"' },
	},
	ContextMenuPopup: {
		align: {
			default: '"center"',
			description: "Aligns the popup with the virtual pointer anchor.",
		},
		collisionPadding: {
			default: "8",
			description: "Keeps the popup inset from viewport collision boundaries.",
		},
		escapeKeydownBehavior: {
			default: '"defer-otherwise-close"',
			description: "Defers to an open submenu Escape layer before closing the root menu.",
		},
		interactOutsideBehavior: { default: '"close"' },
		side: { default: '"bottom"' },
		sideOffset: { default: "4" },
	},
	ContextMenuRadioGroup: {
		value: { default: '""', description: "Selected radio item value." },
	},
	ContextMenuRadioItem: {
		value: {
			default: undefined,
			description: "Value selected by this radio item.",
		},
	},
	ContextMenuSubPopup: {
		align: {
			default: '"start"',
			description: "Aligns the submenu with its trigger.",
		},
		alignOffset: {
			default: "-5 (0 when align is center)",
			description: "Offsets non-centered submenu alignment toward its parent row.",
		},
		collisionPadding: {
			default: "8",
			description: "Keeps the submenu inset from viewport collision boundaries.",
		},
		escapeKeydownBehavior: {
			default: '"close"',
			description: "Closes this submenu before the root menu and restores focus to its trigger.",
		},
		interactOutsideBehavior: { default: '"defer-otherwise-close"' },
		side: {
			default: '"right" in LTR; "left" in RTL',
			description: "Places the submenu at logical inline-end unless explicitly overridden.",
		},
		sideOffset: { default: "0" },
	},
	DatePicker: { label: { default: '"Pick a date"' }, value: { default: undefined } },
	DotMatrixText: {
		text: { description: "Text to render; unsupported characters appear as a box." },
		dot: { default: "8", description: "Dot diameter as pixels or a CSS length." },
		gap: { default: "2", description: "Gap between dots as pixels or a CSS length." },
		color: { default: '"currentColor"', description: "CSS color of each dot." },
		motion: { default: '"reveal"', description: "Reveal, wave, scan, or still motion." },
		duration: { default: "2.4", description: "Animation duration in seconds." },
		stagger: { default: "0.045", description: "Delay between neighbouring dots in seconds." },
		playing: { default: "true", description: "Whether animation is enabled." },
		label: {
			default: "text",
			description: "Accessible label; pass an empty string for decoration.",
		},
	},
	DrawerPopup: {
		position: {
			default: '"bottom"',
			description: "Edge placement for the drawer panel (`bottom` or inset `right`).",
		},
	},
	GroupSeparator: { orientation: { default: '"vertical"' } },
	Input: { type: { default: '"text"' }, value: { default: undefined } },
	InputGroupInput: { type: { default: '"text"' } },
	Menu: { label: { default: '"Menu"' } },
	Meter: { value: { default: "70" } },
	NumberField: {
		label: {
			default: '"Number" outside Field',
			description:
				"Visible scrub label and accessible name; an enclosing Field label is used when omitted.",
		},
		max: { default: undefined },
		min: { default: undefined },
		ref: { description: "Bindable reference to the owned root div." },
		size: { default: '"default"' },
		step: {
			description:
				"Discrete increment for keys, buttons, wheel, and scrubbing; direct text is not snapped.",
		},
		value: {
			default: "defaultValue",
			description:
				"Current finite numeric value. External writes are displayed without callbacks or silent clamping.",
		},
	},
	NumberFieldDecrement: {
		ref: { description: "Bindable reference to the decrement button." },
	},
	NumberFieldGroup: {
		ref: { description: "Bindable reference to the presentational group div." },
	},
	NumberFieldIncrement: {
		ref: { description: "Bindable reference to the increment button." },
	},
	NumberFieldInput: {
		ref: { description: "Bindable reference to the visible spinbutton input." },
	},
	NumberFieldScrubArea: {
		label: {
			default: undefined,
			description:
				"Required non-empty accessible label; custom children replace only its visual contents.",
		},
		ref: { description: "Bindable reference to the scrub-area wrapper." },
	},
	Pagination: { count: { default: "totalPages" } },
	Popover: { label: { default: '"Popover"' } },
	PreviewCard: {
		href: { default: '"#"' },
		label: { default: '"Preview"' },
		title: { default: '"Preview"' },
	},
	Progress: { value: { default: "45" } },
	RadioGroup: { orientation: { default: '"vertical"' } },
	ScrollAreaScrollbar: { orientation: { default: '"vertical"' } },
	Select: { placeholder: { default: '"Select"' }, type: { default: '"single"' } },
	Sidebar: {
		label: { default: '"Sidebar"' },
		mobileTitle: {
			default: '"Sidebar"',
			description: "Accessible sheet title announced when the sidebar opens on mobile viewports.",
		},
		mobileDescription: {
			default: '"Displays the mobile sidebar navigation."',
			description:
				"Accessible sheet description announced when the sidebar opens on mobile viewports.",
		},
		side: { default: '"left"' },
		state: { default: '"expanded"' },
		variant: { default: '"sidebar"' },
	},
	SidebarInput: { value: { default: undefined } },
	SidebarMenuButton: {
		href: { default: "undefined" },
		tooltip: {
			default: "undefined",
			description:
				"Tooltip label shown automatically when the sidebar is collapsed to icons on desktop.",
		},
	},
	SidebarMenuSkeleton: {
		width: {
			default: "undefined",
			description: "Optional CSS width override applied to the skeleton text line.",
		},
	},
	SidebarMenuSubButton: { href: { default: '"#"' }, size: { default: '"md"' } },
	SidebarProvider: {
		defaultOpen: { default: "true" },
		open: { default: "defaultOpen" },
		onOpenChange: {
			description: "Callback invoked whenever the desktop expanded state changes.",
		},
		openMobile: {
			default: "false",
			description:
				"Controls whether the mobile sidebar sheet is open. Bindable with `bind:openMobile`.",
		},
		onOpenMobileChange: {
			description: "Callback invoked whenever the mobile sidebar sheet open state changes.",
		},
		mobileBreakpoint: {
			default: "768",
			description:
				"Viewport width threshold in pixels below which the sidebar renders inside a Sheet.",
		},
		keyboardShortcut: {
			default: '"b"',
			description:
				"Modifier key letter (`Cmd/Ctrl + key`) that toggles the sidebar, or `false` to disable.",
		},
		cookieName: {
			default: "false",
			description:
				"Cookie name used to persist expanded/collapsed state across reloads, or `false` to disable.",
		},
		cookieMaxAge: {
			default: "604800",
			description: "Lifetime in seconds for the persisted sidebar state cookie.",
		},
	},
	Slider: { type: { default: '"single"' } },
	Switch: { id: { default: "useId()" } },
	Tabs: { value: { default: '"tab-1"' }, tabs: { default: '["Overview", "Details"]' } },
	ToggleGroup: {},
	ToolbarGroup: {},
	ToolbarSeparator: { orientation: { default: '"vertical"' } },
	Chat: { ref: { description: "Bindable reference to the chat container section." } },
	ChatBubble: {
		ref: { description: "Bindable reference to the bubble div." },
		align: { default: '"start"', description: "Inline alignment (`start` or `end`)." },
		variant: { default: '"default"', description: "Surface emphasis (`default` or `muted`)." },
		grouped: {
			default: "false",
			description: "Uses uniform rounded corners for consecutive messages.",
		},
	},
	ChatBubbleReactions: { ref: { description: "Bindable reference to the reaction chip row." } },
	ChatCollapsibleMessage: {
		text: { description: "Full message text evaluated against `maxPreviewLength`." },
		showMoreLabel: { description: "Button label shown while collapsed." },
		showLessLabel: { description: "Button label shown while expanded." },
		side: { description: "Message side controlling trigger contrast." },
		maxPreviewLength: { default: "500", description: "Character threshold before collapsing." },
		defaultOpen: { default: "false", description: "Initial expanded state when uncontrolled." },
		open: { description: "Controlled expanded state. Bind with `bind:open`." },
		onOpenChange: { description: "Called when the message expands or collapses." },
		renderText: { description: "Optional snippet to render formatted text such as mentions." },
	},
	ChatConversation: {
		ref: { description: "Bindable reference to the conversation wrapper." },
		scroll: { description: "Scroll controller created with `createChatScroll`." },
		label: { description: 'Accessible label for the `role="log"` viewport.' },
		jumpLabel: {
			default: '"Jump to latest"',
			description: "Label for the scroll-to-latest button.",
		},
		jumpContent: { description: "Optional snippet replacing `jumpLabel`." },
		contentClassName: { default: '""', description: "Class applied to the inner scroll content." },
		overlay: { description: "Snippet rendered over the conversation (e.g. `ChatReplyPreview`)." },
		inactive: {
			default: "false",
			description: "Marks the scrolling log inert while a reply overlay is active.",
		},
		live: { description: "Overrides `aria-live` (`polite` or `off`)." },
	},
	ChatDatePill: { ref: { description: "Bindable reference to the sticky date pill." } },
	ChatDeliveryIndicator: {
		status: {
			description: "Current delivery state (`sending`, `sent`, `delivered`, `read`, `failed`).",
		},
		label: { description: "Accessible status label and tooltip title." },
	},
	ChatEmptyState: {
		title: { description: "Primary empty-state heading." },
		description: { description: "Supporting explanation for the empty state." },
		icon: { description: "Optional icon snippet displayed above the title." },
	},
	ChatJumpToLatestButton: {
		label: { description: "Optional text label when `children` is omitted." },
	},
	ChatLoadingState: {
		label: { description: "Screen-reader status label announced while loading." },
	},
	ChatMemberList: {
		ref: { description: "Bindable reference to the member list element." },
		members: {
			description: "Member entries to display with optional avatars, badges, and actions.",
		},
	},
	ChatMemberSection: {
		label: { description: "Accessible section label." },
		heading: { description: "Optional section heading snippet." },
		members: { description: "Member entries for this group; section hides when empty." },
	},
	ChatMessage: {
		ref: { description: "Bindable reference to the outer message article." },
		side: { description: "Message direction (`incoming` or `outgoing`)." },
		author: { description: "Sender display name shown on the first incoming message in a group." },
		authorContent: { description: "Optional snippet overriding `author`." },
		avatar: { description: "Optional avatar snippet rendered in the leading column." },
		grouped: {
			default: "false",
			description: "Hides repeated sender header/avatar while keeping alignment.",
		},
		lifted: {
			default: "false",
			description: "Hides the timeline source bubble while lifted in reply focus.",
		},
		text: { description: "Plain text rendered via `ChatMessageText` when `children` is omitted." },
		mentions: { default: "[]", description: "Known handles emphasized inside `text`." },
		actions: { description: "Optional action toolbar snippet placed beside the bubble." },
		reactions: { description: "Optional reaction chips snippet placed below the bubble." },
		footer: { description: "Optional timestamp and delivery metadata snippet." },
		bubble: {
			default: "true",
			description: "Wraps content in `ChatMessageBubble`; pass `false` for tombstones.",
		},
		bubbleRef: {
			description: "Bindable reference to the inner bubble element for reply measurement.",
		},
		bubbleClass: {
			default: '""',
			description: "Additional classes forwarded to `ChatMessageBubble`.",
		},
		animateEntrance: { default: "false", description: "Animates newly arriving message bubbles." },
		highlighted: { default: "false", description: "Plays an attention pulse and focus ring." },
		onAnimationComplete: { description: "Called after entrance or highlight animations finish." },
	},
	ChatMessageActionToolbar: {
		side: { description: "Sender side used to align the overflow menu." },
		toolbarLabel: { description: "Accessible label for the action toolbar." },
		reactionPicker: {
			description: "Snippet receiving the toolbar anchor element for `ChatReactionPicker`.",
		},
		onReply: { description: "Click handler for the reply button; omits button when undefined." },
		replyLabel: { default: '"Reply"', description: "Accessible label for the reply button." },
		replyTooltip: { default: '"Reply"', description: "Tooltip text for the reply button." },
		menuChildren: { description: "Optional menu items for the overflow actions menu." },
		moreLabel: {
			default: '"More actions"',
			description: "Accessible label for the overflow menu trigger.",
		},
		moreTooltip: { default: '"More"', description: "Tooltip text for the overflow menu trigger." },
		menuTriggerRef: { description: "Bindable reference to the overflow menu trigger button." },
	},
	ChatMessageAvatar: { ref: { description: "Bindable reference to the avatar column." } },
	ChatMessageBubble: {
		ref: { description: "Bindable reference to the bubble element." },
		side: { description: "Message direction (`incoming` or `outgoing`)." },
		firstInGroup: { default: "true", description: "Applies the sender-side upper corner shape." },
		animateEntrance: { default: "false", description: "Plays spring entrance animation." },
		highlighted: { default: "false", description: "Plays attention pulse and highlight ring." },
		onAnimationComplete: { description: "Called when the bubble animation finishes." },
	},
	ChatMessageContent: { ref: { description: "Bindable reference to the content stack." } },
	ChatMessageFooter: { ref: { description: "Bindable reference to the footer metadata row." } },
	ChatMessageHeader: { ref: { description: "Bindable reference to the author header." } },
	ChatMessageInfo: {
		message: { description: "Snippet rendering the inspected outgoing message preview." },
		metadata: { description: "Snippet rendering sent timestamp and aggregate delivery metadata." },
		groups: { description: "Receipt groups such as Read by, Delivered to, and Pending." },
	},
	ChatMessageLayout: {
		ref: { description: "Bindable reference to the message article element." },
		align: { default: '"start"', description: "Grid alignment (`start` or `end`)." },
	},
	ChatMessageText: {
		text: { description: "Message copy scanned for `@handle` mentions." },
		mentions: { default: "[]", description: "Handles emphasized with medium font weight." },
	},
	ChatReactionChip: {
		animateEntrance: { default: "false", description: "Animates newly added reaction chips." },
		emoji: { description: "Reaction emoji glyph." },
		count: { description: "Reaction count formatted in tabular figures." },
		selected: { description: "Whether the current user selected this reaction." },
		label: { description: "Accessible toggle label describing emoji and count." },
		onClick: { description: "Toggles the reaction when clicked or activated via keyboard." },
		reactorContent: { description: "Optional snippet listing members who reacted." },
		reactorLabel: { description: "Accessible label for the reactor list popover." },
		popupAlign: { description: "Horizontal alignment for the reactor popover." },
	},
	ChatReactionPicker: {
		inToolbar: {
			default: "false",
			description: "Integrates the trigger with `ToolbarButton` roving focus.",
		},
		options: { description: "Quick reaction emoji options and accessible labels." },
		selectedEmojis: { description: "Emojis currently selected by the user." },
		triggerLabel: { description: "Accessible label for the reaction picker button." },
		triggerTooltip: { description: "Tooltip text for the reaction picker button." },
		popupLabel: { description: "Accessible label for the reaction picker popover." },
		popupAlign: { description: "Alignment relative to `popupAnchor` or trigger." },
		popupAnchor: { description: "Optional anchor element (e.g. action toolbar)." },
		onSelect: { description: "Called with the selected emoji string." },
	},
	ChatReplyPreview: {
		target: { description: "Measured source bubble geometry and first-in-group flag." },
		side: { description: "Side of the message being replied to." },
		avatar: { description: "Optional incoming sender avatar snippet." },
		author: { description: "Original sender name restored during cancel exit." },
		replyLabel: { description: "Status label shown above the focused bubble." },
		cancelLabel: { description: "Accessible label for the backdrop and cancel button." },
		dismissReason: {
			default: '"cancel"',
			description: "Determines whether exit returns to source (`cancel`) or fades (`send`).",
		},
		active: { default: "true", description: "Controls enter vs exit animation lifecycle." },
		onCancel: { description: "Called when the user cancels reply focus." },
		onExitComplete: { description: "Called once the exit transition finishes." },
	},
	ChatReplyReference: {
		author: { description: "Quoted message sender name." },
		preview: { description: "Quoted message preview truncated to two lines." },
	},
	ChatStatusBar: {
		title: { description: "Primary connection or room status title." },
		description: { description: "Secondary explanation shown below the title." },
		action: { description: "Optional recovery action snippet (e.g. Reconnect button)." },
	},
	ChatTypingIndicator: {
		ref: { description: "Bindable reference to the typing indicator status row." },
		label: { description: "Accessible status text such as `Maya is typing…`." },
		visible: {
			default: "true",
			description: "Reveals or collapses the typing indicator smoothly.",
		},
	},
	ChatUnreadDivider: { ref: { description: "Bindable reference to the unread divider element." } },
	Composer: {
		ref: { description: "Bindable reference to the composer form or container element." },
		value: {
			default: "[]",
			description: "Controlled structured draft parts. Bind with `bind:value`.",
		},
		defaultValue: {
			default: "[]",
			description: "Initial draft value for uncontrolled usage and resets.",
		},
		triggers: {
			default: "[]",
			description: "Suggestion trigger sources such as `@` mentions or `/` actions.",
		},
		layout: {
			default: '"stacked"',
			description: "Arranges actions below the draft or inline for single-line drafts.",
		},
		disabled: { default: "false", description: "Disables editing, suggestions, and submission." },
		readOnly: {
			default: "false",
			description: "Keeps the draft selectable while blocking edits and submission.",
		},
		submitDisabled: {
			default: "false",
			description: "Blocks Enter and submit-button sending while keeping the draft editable.",
		},
		allowEmpty: {
			default: "false",
			description: "Permits submission when the draft has no text or tokens.",
		},
		submitOnEnter: {
			default: '"always"',
			description: "Controls whether Enter submits (`always`, `desktop`, or `never`).",
		},
		submitOnEmptySuggestions: {
			default: "false",
			description: "Allows Enter to submit when an open suggestion list has zero matches.",
		},
		name: { description: "Serializes the canonical draft text through a hidden input." },
		as: {
			default: '"form"',
			description: "Renders a native form or a div when nested inside another form.",
		},
		onValueChange: { description: "Called after input, selection, history, or reset changes." },
		onSubmit: { description: "Called with the structured `ComposerValue` draft on submission." },
		onQueryChange: { description: "Called when the active trigger query changes or closes." },
		onAction: { description: 'Called when an item with `type: "action"` is selected.' },
	},
	ComposerActionGroup: {
		ref: { description: "Bindable reference to the action group container." },
		align: {
			default: '"start"',
			description: "Places the action group at the inline start or end.",
		},
	},
	ComposerActions: {
		ref: { description: "Bindable reference to the actions toolbar container." },
	},
	ComposerInput: {
		ref: {
			description: "Bindable reference to the underlying contenteditable or textarea element.",
		},
		mode: {
			default: '"editable"',
			description: "Selects structured `editable` mode or plain-text `textarea` mode.",
		},
		placeholder: {
			default: "undefined",
			description: "Placeholder text displayed when the draft is empty.",
		},
		rows: { description: "Optional initial rows attribute when `mode` is `textarea`." },
		tokenVariant: {
			default: '"default"',
			description: "Visual presentation for rendered mention/action tokens.",
		},
		renderToken: {
			description: "Optional snippet for custom token rendering inside the editable input.",
		},
	},
	ComposerItem: {
		ref: { description: "Bindable reference to the suggestion option button." },
		value: { description: "Suggestion item metadata associated with this option." },
	},
	ComposerList: {
		ref: { description: "Bindable reference to the listbox container." },
		id: { description: "Accessible listbox ID referenced by `ComposerInput`." },
	},
	ComposerPopup: {
		ref: { description: "Bindable reference to the floating suggestion popup." },
		anchor: { description: "Optional anchor element; defaults to the enclosing `Composer`." },
		side: { default: '"top"', description: "Preferred side relative to the composer anchor." },
		align: { default: '"start"', description: "Alignment along the composer edge." },
		sideOffset: { default: "6", description: "Distance in pixels from the anchor." },
		alignOffset: { description: "Offset along the alignment axis." },
	},
	ComposerStatus: {
		ref: { description: "Bindable reference to the status banner inside the popup." },
	},
	ComposerSubmit: {
		ref: { description: "Bindable reference to the submit button element." },
		variant: { default: '"default"', description: "Visual button variant." },
		size: { default: '"icon"', description: "Button size preset." },
		disabled: { description: "Overrides the shared composer submission disabled state." },
	},
	ComposerToken: {
		variant: {
			default: '"default"',
			description: "Renders inline emphasized text or a rounded chip.",
		},
		token: { description: "Structured mention or action token data." },
		icon: { description: "Optional icon snippet rendered when `variant` is `chip`." },
	},
};

/** @type {[RegExp, string][]} */
const suffixDescriptions = [
	[/Action$/, "Renders the primary action for the parent component."],
	[/Addon$/, "Renders supporting content attached to an input group."],
	[/Body$/, "Groups the main rows or body content."],
	[/Button$/, "Renders a button-shaped control for the parent component."],
	[/Cancel$/, "Renders a cancellation action for the parent component."],
	[/Caption$/, "Provides a caption for the parent component."],
	[/Cell$/, "Renders one cell within the parent component."],
	[/Clear$/, "Renders a control that clears the current value."],
	[/Close$/, "Renders a control that closes the parent surface."],
	[/Collection$/, "Connects repeated items to the parent collection state."],
	[/Content$/, "Wraps the primary content for the parent component."],
	[/Corner$/, "Renders the corner where horizontal and vertical scrollbars meet."],
	[/Description$/, "Provides supporting copy for the parent component."],
	[/Dialog$/, "Composes the parent component into a dialog-style surface."],
	[/Ellipsis$/, "Represents skipped pages in pagination."],
	[/Empty$/, "Renders fallback content when the collection has no results."],
	[/Error$/, "Renders validation or error feedback for the parent field."],
	[/Fallback$/, "Renders fallback content when primary media is unavailable."],
	[/Footer$/, "Groups footer content and actions for the parent component."],
	[/GroupAction$/, "Renders an action associated with a sidebar group."],
	[/GroupContent$/, "Wraps the content inside a sidebar group."],
	[/GroupItem$/, "Renders one item inside a toolbar group."],
	[/GroupLabel$/, "Labels a group of related items."],
	[/Group$/, "Groups related items inside the parent component."],
	[/Handle$/, "Renders the drag or grab handle for the parent component."],
	[/Head$/, "Renders a header cell for a table."],
	[/Header$/, "Groups heading content for the parent component."],
	[/Image$/, "Renders the primary image for the parent component."],
	[/Indicator$/, "Renders the visual indicator for the current value or state."],
	[/Input$/, "Renders the input field for the parent component."],
	[/Inset$/, "Wraps page content adjacent to the sidebar."],
	[/Item$/, "Renders one selectable or repeated item."],
	[/Label$/, "Labels the parent component or a grouped section."],
	[/Legend$/, "Names the grouped controls inside a fieldset."],
	[/Link$/, "Renders a link-styled navigation item."],
	[/List$/, "Wraps a list of related items."],
	[/Media$/, "Renders the media area for the parent component."],
	[/MenuAction$/, "Renders an action attached to a sidebar menu item."],
	[/MenuBadge$/, "Renders a badge inside a sidebar menu item."],
	[/MenuButton$/, "Renders the main interactive sidebar menu control."],
	[/MenuItem$/, "Renders one item inside a sidebar menu."],
	[/MenuSkeleton$/, "Renders a loading placeholder for sidebar menu content."],
	[/MenuSubButton$/, "Renders an interactive item inside a sidebar submenu."],
	[/MenuSubItem$/, "Renders one item inside a sidebar submenu."],
	[/MenuSub$/, "Groups nested sidebar menu content."],
	[/Menu$/, "Groups sidebar menu items."],
	[/NextButton$/, "Renders the next-page button control."],
	[/Next$/, "Renders navigation to the next page."],
	[/Page$/, "Renders one numbered page control."],
	[/Panel$/, "Renders the main panel surface for the parent component."],
	[/Popup$/, "Renders the floating or modal surface for the parent component."],
	[/PrevButton$/, "Renders the previous-page button control."],
	[/Previous$/, "Renders navigation to the previous page."],
	[/Provider$/, "Provides shared state and context to child components."],
	[/Rail$/, "Renders the sidebar resize or collapse rail."],
	[/Range$/, "Renders the filled range between slider values."],
	[/Row$/, "Renders one row inside the parent table."],
	[/Scrollbar$/, "Renders a scrollbar for the scroll area."],
	[/Separator$/, "Visually separates related content."],
	[/Shortcut$/, "Displays a keyboard shortcut hint."],
	[/Status$/, "Renders status text for the current collection state."],
	[/SubPopup$/, "Renders the floating surface for a submenu."],
	[/SubTrigger$/, "Renders the control that opens a submenu."],
	[/Sub$/, "Provides state and structure for nested menu content."],
	[/Text$/, "Renders text content inside the parent component."],
	[/Textarea$/, "Renders a multiline input inside the parent component."],
	[/ThumbLabel$/, "Labels a slider thumb."],
	[/Thumb$/, "Renders the draggable or moving indicator."],
	[/TickLabel$/, "Labels a slider tick mark."],
	[/Tick$/, "Renders one slider tick mark."],
	[/Title$/, "Names the parent surface or section."],
	[/Track$/, "Renders the track that contains the current value indicator."],
	[/Trigger$/, "Renders the control that opens, closes, or selects related content."],
	[/Value$/, "Renders the current value for the parent component."],
	[/Validity$/, "Renders validation state for the parent field."],
	[/Viewport$/, "Wraps the scrollable viewport for the parent component."],
];

/** @type {Record<string, string>} */
const elementDescriptions = {
	ContextMenuCheckboxItem:
		"Renders a bindable checkbox action with either a checkmark or switch presentation.",
	ContextMenuGroup: "Groups related contextual actions without adding another interactive layer.",
	ContextMenuGroupLabel: "Labels a related group of contextual actions.",
	ContextMenuItem: "Renders a selectable contextual action with default or destructive styling.",
	ContextMenuLinkItem:
		"Renders a menu item as a semantic anchor while preserving menu keyboard behavior.",
	ContextMenuPopup:
		"Portals and positions the contextual menu surface at the pointer or keyboard anchor.",
	ContextMenuRadioGroup: "Coordinates one selected value across related radio menu items.",
	ContextMenuRadioItem: "Renders one bindable single-choice action within a radio group.",
	ContextMenuSeparator: "Visually separates groups of contextual actions.",
	ContextMenuShortcut: "Displays a semantic keyboard shortcut hint aligned to an item.",
	ContextMenuSub: "Provides independent open state for a nested contextual menu.",
	ContextMenuSubPopup: "Portals and positions the floating surface for a nested menu.",
	ContextMenuSubTrigger: "Opens a nested contextual menu with pointer or keyboard input.",
	ContextMenuTrigger:
		"Defines the right-click target and opens from Shift+F10 or the Context Menu key.",
	NumberFieldDecrement:
		"Decreases the shared value, including press-and-hold repetition and bound handling.",
	NumberFieldGroup:
		"Groups the input and step controls into one focus-ring and validation surface.",
	NumberFieldIncrement:
		"Increases the shared value, including press-and-hold repetition and bound handling.",
	NumberFieldInput: "Renders the locale-aware text input with accessible spinbutton semantics.",
	NumberFieldScrubArea:
		"Labels the input and supports horizontal pointer scrubbing on fine pointers.",
	ChatBubble: "Renders a rounded chat bubble with sender-aware corners and surface contrast.",
	ChatBubbleReactions: "Wraps reaction chips below a message bubble.",
	ChatCollapsibleMessage: "Collapses long plain or formatted messages behind an accessible toggle.",
	ChatConversation:
		'Provides the scrollable `role="log"` viewport, edge fades, and jump-to-latest control.',
	ChatDatePill: "Renders a sticky pill separator marking a conversation date group.",
	ChatDeliveryIndicator:
		"Displays an accessible delivery status icon (`sending`, `sent`, `delivered`, `read`, `failed`).",
	ChatEmptyState: "Renders an empty or access-state callout inside the conversation.",
	ChatJumpToLatestButton:
		"Renders the floating pill button that scrolls back to the newest messages.",
	ChatLoadingState: "Renders accessible skeleton chat rows while conversation history loads.",
	ChatMemberList: "Renders a structured list of chat members with avatars, badges, and actions.",
	ChatMemberSection: "Renders a labeled section of members that hides automatically when empty.",
	ChatMessage:
		"Composes layout, avatar, header, bubble, actions, reactions, and footer for one message.",
	ChatMessageActionToolbar:
		"Provides hover/focus-revealed reaction, reply, and menu controls beside a bubble.",
	ChatMessageAvatar: "Reserves the leading avatar column for incoming messages.",
	ChatMessageBubble: "Renders a message bubble with optional entrance and highlight animations.",
	ChatMessageContent: "Stacks the bubble row, reaction chips, and metadata footer.",
	ChatMessageFooter: "Displays compact timestamps and delivery indicators below a message.",
	ChatMessageHeader: "Displays the sender name above the first message in a group.",
	ChatMessageInfo: "Displays an outgoing message preview alongside grouped delivery receipt lists.",
	ChatMessageLayout: "Provides the CSS grid layout aligning incoming and outgoing message columns.",
	ChatMessageText: "Formats message copy with medium-weight emphasis on known `@handle` mentions.",
	ChatReactionChip:
		"Renders a toggleable emoji reaction counter with an optional hover/focus/long-press reactor popover.",
	ChatReactionPicker: "Opens a quick-reaction emoji popover anchored to a message or toolbar.",
	ChatReplyPreview:
		"Focuses a quoted message above the composer with backdrop dim and return animation.",
	ChatReplyReference: "Renders a clickable quoted-message preview inside a reply bubble.",
	ChatStatusBar:
		"Displays connection or room feedback above the timeline with an optional recovery action.",
	ChatTypingIndicator: "Renders an animated typing indicator with reduced-motion fallback.",
	ChatUnreadDivider: "Separates previously read history from newly arrived unread messages.",
	ComposerActionGroup: "Groups leading or trailing action buttons inside `ComposerActions`.",
	ComposerActions: "Holds leading and trailing action groups below or beside the composer input.",
	ComposerInput: "Renders the bounded scrollable contenteditable or plain-text textarea surface.",
	ComposerItem: "Renders one selectable suggestion row inside `ComposerList`.",
	ComposerList: "Renders the scrollable suggestion listbox and default item rows.",
	ComposerPopup: "Portals and positions the floating suggestion surface relative to the composer.",
	ComposerStatus: "Displays loading, empty, or error feedback inside `ComposerPopup`.",
	ComposerSubmit: "Submits the composer draft while preserving editor focus on pointer press.",
	ComposerToken: "Renders an inline mention or action token inside or alongside the draft.",
};

/**
 * @param {string} rootName
 * @param {string} elementName
 */
function descriptionForElement(rootName, elementName) {
	if (elementName === rootName) {
		const metadata = metadataByName[rootName];
		return metadata.status === "deferred"
			? "This deferred component does not publish an implemented Svelte API."
			: metadata.description;
	}

	if (elementDescriptions[elementName]) {
		return elementDescriptions[elementName];
	}

	for (const [pattern, description] of suffixDescriptions) {
		if (pattern.test(elementName)) {
			return description;
		}
	}

	return `Renders a ${rootName} part used to compose the component.`;
}

/**
 * @param {string} elementName
 * @param {string} name
 * @returns {CuratedProp}
 */
function propForName(elementName, name) {
	const metadata = {
		...(propMetadata[name] ?? {
			description: `Configures the ${name} behavior for this component.`,
		}),
		...(propOverridesByElement[elementName]?.[name] ?? {}),
	};

	return metadata;
}

/**
 * @param {string} name
 * @returns {ApiContract[]}
 */
function contractsForComponent(name) {
	const elements = [name, ...(partsByName[name] ?? [])];

	return elements.map((elementName) => ({
		name: elementName,
		description: descriptionForElement(name, elementName),
		ownProps: Object.fromEntries(
			implementedElements.has(elementName)
				? (customPropsByElement[elementName] ?? []).map((propName) => [
						propName,
						propForName(elementName, propName),
					])
				: []
		),
		signatureProps: signaturePropsByElement[elementName],
	}));
}

/** @type {Record<string, string[]>} */
const signaturePropsByElement = {
	Accordion: ["type", "value", "onValueChange"],
	Autocomplete: ["type", "value", "onValueChange"],
	Button: ["href", "type", "target", "download", "form", "disabled"],
	Calendar: ["type", "value", "onValueChange"],
	Combobox: ["type", "value", "onValueChange"],
	ContextMenu: ["open", "onOpenChange", "onOpenChangeComplete", "dir"],
	ContextMenuCheckboxItem: ["checked", "onCheckedChange", "indeterminate", "onIndeterminateChange"],
	ContextMenuRadioGroup: ["value", "onValueChange"],
	ContextMenuSub: ["open", "onOpenChange", "onOpenChangeComplete"],
	Select: ["type", "value", "onValueChange"],
	Slider: ["type", "value", "onValueChange", "onValueCommit"],
	NumberField: ["value", "onValueChange", "onValueCommit"],
	ToggleGroup: ["type", "value", "onValueChange"],
};

/** @type {Record<string, ApiContract[]>} */
export const apiContracts = Object.fromEntries(
	Object.keys(metadataByName).map((name) => [name, contractsForComponent(name)])
);
