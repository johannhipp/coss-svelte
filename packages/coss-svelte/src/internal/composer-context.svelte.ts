import { getContext, setContext } from "svelte";
import { COMPOSER_CLIPBOARD_TYPE, parseComposerClipboard } from "./composer-clipboard.js";
import {
	type ActiveQuery,
	type ComposerChangeDetails,
	type ComposerItemValue,
	type ComposerLayout,
	type ComposerQuery,
	type ComposerSelection,
	type ComposerSnapshot,
	type ComposerStatusKind,
	type ComposerTrigger,
	type ComposerValue,
	currentQuery,
	equalValue,
	getComposerText,
	getFilteredItems,
	hasVisibleItems,
	insertItem,
	insertPlainText,
	readSelection,
	readValue,
	restoreSelection,
	writeValue,
} from "./composer-document.js";
import { continuesPastQuery } from "./composer-query.js";

const COMPOSER_CONTEXT_KEY = Symbol("coss-svelte-composer");

export interface ComposerStateConfig {
	getValue: () => ComposerValue;
	setValue: (nextValue: ComposerValue) => void;
	getDefaultValue: () => ComposerValue;
	getTriggers: () => readonly ComposerTrigger[];
	getLayout: () => ComposerLayout;
	getDisabled: () => boolean;
	getReadOnly: () => boolean;
	getSubmitDisabled: () => boolean;
	getAllowEmpty: () => boolean;
	getSubmitOnEnter: () => "desktop" | "always" | "never";
	getSubmitOnEmptySuggestions: () => boolean;
	getOnValueChange: () =>
		| ((value: ComposerValue, details: ComposerChangeDetails) => void)
		| undefined;
	getOnSubmit: () => ((value: ComposerValue) => void) | undefined;
	getOnQueryChange: () => ((query: ComposerQuery | null) => void) | undefined;
	getOnAction: () => ((item: ComposerItemValue, query: ComposerQuery) => void) | undefined;
}

export interface ComposerPublicContext {
	readonly value: ComposerValue;
	readonly isEmpty: boolean;
	readonly canSubmit: boolean;
	readonly disabled: boolean;
	readonly readOnly: boolean;
	readonly status: ComposerStatusKind;
	readonly layout: ComposerLayout;
	readonly multiline: boolean;
	submit: () => void;
	insertTrigger: (character: string) => void;
	reset: () => void;
}

export class ComposerState {
	#config: ComposerStateConfig;
	rootElement = $state<HTMLElement | null>(null);
	inputElement = $state<HTMLElement | null>(null);
	scrollElement = $state<HTMLElement | null>(null);
	isComposing = $state(false);
	multiline = $state(false);
	activeQuery = $state<ActiveQuery | null>(null);
	highlightedIndex = $state(-1);
	tokenVersion = $state(0);
	listId = "";

	#history: {
		current: ComposerSnapshot;
		past: ComposerSnapshot[];
		future: ComposerSnapshot[];
		inputType: string;
		timestamp: number;
	};
	#pendingInput: { type: string; selection: ComposerSelection | null } = {
		type: "",
		selection: null,
	};
	#lastSelection: ComposerSelection | null = null;
	#compositionValue: ComposerValue = [];
	#ignoreCompositionInput = false;
	#dismissedQueryKey: string | null = null;
	#lastNotifiedQuerySignature = "";
	#registeredItemIds = new Map<string, HTMLElement>();

	constructor(config: ComposerStateConfig) {
		this.#config = config;
		this.#history = {
			current: { value: config.getValue(), selection: null },
			past: [],
			future: [],
			inputType: "",
			timestamp: 0,
		};
	}

	get value(): ComposerValue {
		return this.#config.getValue();
	}

	get triggers(): readonly ComposerTrigger[] {
		return this.#config.getTriggers();
	}

	get layout(): ComposerLayout {
		return this.#config.getLayout();
	}

	get disabled(): boolean {
		return this.#config.getDisabled();
	}

	get readOnly(): boolean {
		return this.#config.getReadOnly();
	}

	get submitDisabled(): boolean {
		return this.#config.getSubmitDisabled();
	}

	get allowEmpty(): boolean {
		return this.#config.getAllowEmpty();
	}

	get submitOnEnter(): "desktop" | "always" | "never" {
		return this.#config.getSubmitOnEnter();
	}

	get submitOnEmptySuggestions(): boolean {
		return this.#config.getSubmitOnEmptySuggestions();
	}

	get isTextarea(): boolean {
		return (
			typeof HTMLTextAreaElement !== "undefined" && this.inputElement instanceof HTMLTextAreaElement
		);
	}

	get isEmpty(): boolean {
		return !getComposerText(this.value);
	}

	get canSubmit(): boolean {
		return (
			!this.isComposing &&
			!this.disabled &&
			!this.readOnly &&
			!this.submitDisabled &&
			(this.allowEmpty || Boolean(getComposerText(this.value).trim()))
		);
	}

	get activeTrigger(): ComposerTrigger | undefined {
		const character = this.activeQuery?.character;
		if (!character) return undefined;
		return this.triggers.find((trigger) => trigger.character === character);
	}

	get status(): ComposerStatusKind {
		return this.activeTrigger?.status ?? "ready";
	}

	get options(): readonly ComposerItemValue[] {
		return getFilteredItems(this.activeTrigger, this.activeQuery);
	}

	get suggestionsEnabled(): boolean {
		return (
			this.triggers.length > 0 &&
			!this.isTextarea &&
			!this.isComposing &&
			!this.disabled &&
			!this.readOnly
		);
	}

	get popupOpen(): boolean {
		const query = this.activeQuery;
		const trigger = this.activeTrigger;
		if (!this.suggestionsEnabled || !query || !trigger || this.#dismissedQueryKey === query.key) {
			return false;
		}
		const opts = this.options;
		if (query.spaceAfter) {
			return opts.some((item) => continuesPastQuery(item.label, query.text));
		}
		return hasVisibleItems(trigger, opts);
	}

	get highlightedItem(): ComposerItemValue | undefined {
		const opts = this.options;
		if (this.highlightedIndex < 0 || this.highlightedIndex >= opts.length) return undefined;
		const item = opts[this.highlightedIndex];
		return item && !item.disabled ? item : undefined;
	}

	get highlightedItemId(): string | undefined {
		const item = this.highlightedItem;
		if (!item || !this.listId) return undefined;
		return `${this.listId}-item-${item.id}`;
	}

	registerItemElement(id: string, element: HTMLElement | null): void {
		if (element) this.#registeredItemIds.set(id, element);
		else this.#registeredItemIds.delete(id);
	}

	syncExternalValue(): void {
		const input = this.inputElement;
		if (!input || this.isComposing) return;
		const value = this.value;
		const expected: ComposerValue = this.isTextarea
			? getComposerText(value)
				? [{ type: "text", text: getComposerText(value) }]
				: []
			: value;

		if (!equalValue(this.#history.current.value, expected)) {
			this.#lastSelection = null;
			this.#history = {
				current: { value: expected, selection: null },
				past: [],
				future: [],
				inputType: "",
				timestamp: 0,
			};
		}

		if (!equalValue(readValue(input), expected)) {
			const selection = readSelection(input);
			writeValue(input, expected);
			restoreSelection(input, selection);
			this.activeQuery = null;
			this.#dismissedQueryKey = null;
			this.notifyQueryChange(null);
			this.tokenVersion += 1;
		}

		if (typeof HTMLTextAreaElement !== "undefined" && input instanceof HTMLTextAreaElement) {
			input.disabled = this.disabled;
			input.readOnly = this.readOnly;
		}
	}

	private notifyQueryChange(query: ActiveQuery | null): void {
		const payload: ComposerQuery | null = query
			? { character: query.character, text: query.text, key: query.key }
			: null;
		const signature = payload ? `${payload.character}\0${payload.text}\0${payload.key}` : "";
		if (signature === this.#lastNotifiedQuerySignature) return;
		this.#lastNotifiedQuerySignature = signature;
		this.#config.getOnQueryChange()?.(payload);
	}

	private syncHighlightedIndex(): void {
		const opts = this.options;
		if (!this.popupOpen || opts.length === 0) {
			this.highlightedIndex = -1;
			return;
		}
		if (
			this.highlightedIndex >= 0 &&
			this.highlightedIndex < opts.length &&
			!opts[this.highlightedIndex]?.disabled
		) {
			return;
		}
		this.highlightedIndex = opts.findIndex((item) => !item.disabled);
	}

	updateQuery(): void {
		const input = this.inputElement;
		const next =
			input &&
			!this.isComposing &&
			typeof document !== "undefined" &&
			document.activeElement === input &&
			this.triggers.length > 0 &&
			!this.disabled &&
			!this.readOnly &&
			!this.isTextarea
				? currentQuery(input, this.triggers)
				: null;

		if (!next || next.key !== this.#dismissedQueryKey) {
			this.#dismissedQueryKey = null;
		}

		const active = next && next.key === this.#dismissedQueryKey ? null : next;
		if (this.activeQuery?.key !== active?.key || this.activeQuery?.node !== active?.node) {
			this.activeQuery = active;
			this.highlightedIndex = -1;
		}
		this.syncHighlightedIndex();
		this.notifyQueryChange(active);
	}

	dismissSuggestions(): void {
		this.#dismissedQueryKey = this.activeQuery?.key ?? null;
		this.activeQuery = null;
		this.highlightedIndex = -1;
		this.notifyQueryChange(null);
	}

	highlightItem(item: ComposerItemValue): void {
		if (item.disabled) return;
		const index = this.options.findIndex((candidate) => candidate.id === item.id);
		if (index >= 0) this.highlightedIndex = index;
	}

	private moveHighlight(step: 1 | -1): void {
		const opts = this.options;
		if (opts.length === 0) return;
		let index = this.highlightedIndex;
		for (let count = 0; count < opts.length; count += 1) {
			index = (index + step + opts.length) % opts.length;
			if (!opts[index]?.disabled) {
				this.highlightedIndex = index;
				this.#registeredItemIds.get(opts[index].id)?.scrollIntoView({ block: "nearest" });
				return;
			}
		}
	}

	private jumpHighlight(edge: "start" | "end"): void {
		const opts = this.options;
		const indices =
			edge === "start" ? opts.map((_, i) => i) : opts.map((_, i) => opts.length - 1 - i);
		for (const index of indices) {
			if (!opts[index]?.disabled) {
				this.highlightedIndex = index;
				this.#registeredItemIds.get(opts[index].id)?.scrollIntoView({ block: "nearest" });
				return;
			}
		}
	}

	publish(reason: ComposerChangeDetails["reason"] = "input"): void {
		const input = this.inputElement;
		if (!input || this.isComposing || this.disabled || this.readOnly) return;
		const next = readValue(input);
		if (!this.isTextarea) {
			const previous = this.#history;
			if (!equalValue(previous.current.value, next)) {
				const before = this.#pendingInput;
				const now = Date.now();
				const group =
					reason === "input" &&
					/^(insertText|deleteContentBackward|deleteContentForward)$/.test(before.type) &&
					previous.inputType === before.type &&
					now - previous.timestamp < 1000 &&
					before.selection?.anchor === previous.current.selection?.anchor &&
					before.selection?.focus === previous.current.selection?.focus;
				if (!group) {
					previous.past.push({
						...previous.current,
						selection: before.selection,
					});
				}
				if (previous.past.length > 100) previous.past.shift();
				previous.future = [];
				previous.current = { value: next, selection: readSelection(input) };
				previous.inputType = before.type;
				previous.timestamp = now;
			}
			this.#pendingInput = { type: "", selection: null };
		}

		if (!equalValue(next, this.value)) {
			this.#config.setValue(next);
			this.#config.getOnValueChange()?.(next, { reason });
		}
		this.tokenVersion += 1;
		this.#dismissedQueryKey = null;
		this.updateQuery();
		this.measureLayout();
	}

	selectItem = (suggestion: ComposerItemValue): void => {
		const input = this.inputElement;
		const query = this.activeQuery;
		const trigger = this.activeTrigger;
		if (
			this.disabled ||
			this.readOnly ||
			this.isComposing ||
			suggestion.disabled ||
			!query ||
			!input?.contains(query.node)
		) {
			return;
		}
		if (trigger?.queryKey !== undefined && trigger.queryKey !== query.key) {
			return;
		}
		this.#pendingInput = {
			type: "selection",
			selection: readSelection(input),
		};
		const onAction = this.#config.getOnAction();
		if (suggestion.type === "action" && onAction) {
			const range = document.createRange();
			range.setStart(query.node, query.start);
			range.setEnd(query.node, query.end);
			range.deleteContents();
			range.collapse(true);
			const selection = window.getSelection();
			selection?.removeAllRanges();
			selection?.addRange(range);
			this.publish("selection");
			this.activeQuery = null;
			this.notifyQueryChange(null);
			onAction(suggestion, { character: query.character, text: query.text, key: query.key });
			return;
		}
		insertItem(input, query, suggestion);
		this.publish("selection");
		this.activeQuery = null;
		this.highlightedIndex = -1;
		this.notifyQueryChange(null);
	};

	insertTrigger = (character: string): void => {
		const input = this.inputElement;
		if (
			!input ||
			this.isTextarea ||
			this.disabled ||
			this.readOnly ||
			this.isComposing ||
			!this.triggers.some((trigger) => trigger.character === character)
		) {
			return;
		}
		const text = getComposerText(readValue(input));
		const selection = readSelection(input) ??
			this.#lastSelection ?? {
				anchor: text.length,
				focus: text.length,
			};
		input.focus({ preventScroll: true });
		restoreSelection(input, selection);
		const start = Math.min(selection.anchor, selection.focus);
		const end = Math.max(selection.anchor, selection.focus);
		const preceding = text.slice(0, start);
		const following = text.slice(end);
		const prefix = preceding && !/\s$/u.test(preceding) ? " " : "";
		const suffix = following && !/^\s/u.test(following) ? " " : "";
		this.#pendingInput = { type: "trigger", selection: readSelection(input) };
		insertPlainText(input, `${prefix}${character}${suffix}`);
		if (suffix) {
			const caret = start + prefix.length + character.length;
			restoreSelection(input, { anchor: caret, focus: caret });
		}
		this.publish();
		this.#lastSelection = readSelection(input);
	};

	runHistory(direction: "undo" | "redo"): void {
		const input = this.inputElement;
		if (!input || this.isTextarea || this.disabled || this.readOnly || this.isComposing) {
			return;
		}
		const state = this.#history;
		const source = direction === "undo" ? state.past : state.future;
		const destination = direction === "undo" ? state.future : state.past;
		const snapshot = source.pop();
		if (!snapshot) return;
		destination.push({
			value: readValue(input),
			selection: readSelection(input),
		});
		state.current = snapshot;
		state.inputType = "";
		writeValue(input, snapshot.value);
		restoreSelection(input, snapshot.selection);
		this.#config.setValue(snapshot.value);
		this.#config.getOnValueChange()?.(snapshot.value, { reason: "history" });
		this.tokenVersion += 1;
		this.dismissSuggestions();
		this.measureLayout();
	}

	performSubmit(): void {
		if (!this.canSubmit || this.isComposing) return;
		this.dismissSuggestions();
		this.#config.getOnSubmit()?.(this.value);
	}

	submit = (): void => {
		if (!this.canSubmit || this.isComposing) return;
		const root = this.rootElement;
		if (typeof HTMLFormElement !== "undefined" && root instanceof HTMLFormElement) {
			root.requestSubmit();
		} else {
			this.performSubmit();
		}
	};

	reset = (next?: ComposerValue): void => {
		const target = next ?? this.#config.getDefaultValue();
		this.#lastSelection = null;
		this.#history = {
			current: { value: target, selection: null },
			past: [],
			future: [],
			inputType: "",
			timestamp: 0,
		};
		this.dismissSuggestions();
		if (this.inputElement) {
			writeValue(this.inputElement, target);
		}
		this.#config.setValue(target);
		this.#config.getOnValueChange()?.(target, { reason: "reset" });
		this.tokenVersion += 1;
		this.measureLayout();
	};

	handleFormSubmit(event: SubmitEvent): void {
		if (event.defaultPrevented || event.target !== event.currentTarget) return;
		event.preventDefault();
		this.performSubmit();
	}

	handleBeforeInput(event: InputEvent): void {
		const input = this.inputElement;
		if (!input || this.isTextarea || event.defaultPrevented) return;
		if (this.disabled || this.readOnly || event.inputType.startsWith("format")) {
			event.preventDefault();
			return;
		}
		if (event.inputType === "historyUndo" || event.inputType === "historyRedo") {
			event.preventDefault();
			this.runHistory(event.inputType === "historyUndo" ? "undo" : "redo");
		} else if (!this.isComposing) {
			this.#pendingInput = {
				type: event.inputType,
				selection: readSelection(input),
			};
		}
	}

	handleSelectionChange(): void {
		const input = this.inputElement;
		if (
			input &&
			typeof document !== "undefined" &&
			document.activeElement === input &&
			!this.isComposing
		) {
			this.#lastSelection = readSelection(input);
			this.updateQuery();
		}
	}

	handleInputFocus(): void {
		const input = this.inputElement;
		if (input && !this.isTextarea && !this.disabled && !this.readOnly) {
			if (!this.isComposing && readValue(input).length === 0) {
				input.ownerDocument.getSelection()?.setBaseAndExtent(input, 0, input, 0);
			}
		}
		this.updateQuery();
	}

	handleInputBlur(): void {
		const input = this.inputElement;
		if (input) {
			this.#lastSelection = readSelection(input) ?? this.#lastSelection;
		}
		this.#dismissedQueryKey = null;
		this.activeQuery = null;
		this.highlightedIndex = -1;
		this.notifyQueryChange(null);
	}

	handleKeyDown(event: KeyboardEvent): void {
		if (event.defaultPrevented || this.isComposing || event.isComposing || event.keyCode === 229) {
			return;
		}

		if (this.popupOpen) {
			if (event.key === "ArrowDown") {
				event.preventDefault();
				this.moveHighlight(1);
				return;
			}
			if (event.key === "ArrowUp") {
				event.preventDefault();
				this.moveHighlight(-1);
				return;
			}
			if (event.key === "Home") {
				event.preventDefault();
				this.jumpHighlight("start");
				return;
			}
			if (event.key === "End") {
				event.preventDefault();
				this.jumpHighlight("end");
				return;
			}
			if (event.key === "Escape") {
				event.preventDefault();
				this.dismissSuggestions();
				return;
			}
			if (event.key === "Tab" || (event.key === "Enter" && !event.shiftKey)) {
				const chosen = this.highlightedItem;
				if (chosen) {
					event.preventDefault();
					this.selectItem(chosen);
					return;
				}
				if (event.key === "Enter" && !this.submitOnEmptySuggestions && this.options.length === 0) {
					// If status is loading/error or showEmpty without items and not submitOnEmptySuggestions,
					// let Enter submit only when submitOnEmptySuggestions is enabled.
					if (this.status !== "ready") {
						event.preventDefault();
						return;
					}
				}
			}
		}

		if (
			!this.isTextarea &&
			(event.metaKey || event.ctrlKey) &&
			!event.altKey &&
			(event.key.toLowerCase() === "z" || (event.ctrlKey && event.key.toLowerCase() === "y"))
		) {
			event.preventDefault();
			this.runHistory(event.shiftKey || event.key.toLowerCase() === "y" ? "redo" : "undo");
			return;
		}

		if (
			event.key === "Enter" &&
			!event.shiftKey &&
			(this.submitOnEnter === "always" ||
				(this.submitOnEnter === "desktop" &&
					typeof window !== "undefined" &&
					window.matchMedia("(pointer: fine)").matches))
		) {
			event.preventDefault();
			this.submit();
		}
	}

	handleKeyUp(event: KeyboardEvent): void {
		if (!event.defaultPrevented && !this.isComposing) {
			this.updateQuery();
		}
	}

	handleInput(): void {
		if (this.#ignoreCompositionInput) return;
		this.publish();
	}

	handleCompositionStart(): void {
		const input = this.inputElement;
		this.#pendingInput = {
			type: "composition",
			selection: input ? readSelection(input) : null,
		};
		this.isComposing = true;
		this.#compositionValue = this.value;
		this.activeQuery = null;
		this.notifyQueryChange(null);
	}

	handleCompositionEnd(): void {
		this.isComposing = false;
		this.#ignoreCompositionInput = true;
		queueMicrotask(() => {
			this.#ignoreCompositionInput = false;
		});
		if (equalValue(this.#compositionValue, this.value)) {
			this.publish();
		}
	}

	handleCopy(event: ClipboardEvent): void {
		const target = event.currentTarget;
		if (
			event.defaultPrevented ||
			!(target instanceof HTMLElement) ||
			this.isTextarea ||
			!event.clipboardData
		) {
			return;
		}
		const selection = window.getSelection();
		if (
			!selection?.rangeCount ||
			selection.isCollapsed ||
			!target.contains(selection.anchorNode) ||
			!target.contains(selection.focusNode)
		) {
			return;
		}
		const fragment = document.createElement("div");
		fragment.append(selection.getRangeAt(0).cloneContents());
		const copiedValue = readValue(fragment, false);
		event.clipboardData.setData("text/plain", getComposerText(copiedValue));
		event.clipboardData.setData(COMPOSER_CLIPBOARD_TYPE, JSON.stringify(copiedValue));
		event.preventDefault();
	}

	handleCut(event: ClipboardEvent): void {
		const target = event.currentTarget;
		if (
			event.defaultPrevented ||
			!(target instanceof HTMLElement) ||
			this.isTextarea ||
			!event.clipboardData
		) {
			return;
		}
		const selection = window.getSelection();
		if (
			!selection?.rangeCount ||
			selection.isCollapsed ||
			!target.contains(selection.anchorNode) ||
			!target.contains(selection.focusNode)
		) {
			return;
		}
		const fragment = document.createElement("div");
		fragment.append(selection.getRangeAt(0).cloneContents());
		const copiedValue = readValue(fragment, false);
		event.clipboardData.setData("text/plain", getComposerText(copiedValue));
		event.clipboardData.setData(COMPOSER_CLIPBOARD_TYPE, JSON.stringify(copiedValue));
		event.preventDefault();
		if (this.disabled || this.readOnly || this.isComposing) return;
		this.#pendingInput = { type: "cut", selection: readSelection(target) };
		selection.getRangeAt(0).deleteContents();
		this.publish();
	}

	handlePaste(event: ClipboardEvent): void {
		const target = event.currentTarget;
		if (
			event.defaultPrevented ||
			!(target instanceof HTMLElement) ||
			this.isTextarea ||
			!event.clipboardData
		) {
			return;
		}
		event.preventDefault();
		if (this.disabled || this.readOnly || this.isComposing) return;
		this.#pendingInput = { type: "paste", selection: readSelection(target) };
		const pastedValue = parseComposerClipboard(
			event.clipboardData.getData(COMPOSER_CLIPBOARD_TYPE)
		);
		if (pastedValue) {
			const selection = window.getSelection();
			if (
				!selection?.rangeCount ||
				!target.contains(selection.anchorNode) ||
				!target.contains(selection.focusNode)
			) {
				return;
			}
			const range = selection.getRangeAt(0);
			range.deleteContents();
			const fragment = document.createElement("div");
			writeValue(fragment, pastedValue);
			const nodes = Array.from(fragment.childNodes).filter(
				(node) => !(node instanceof HTMLElement && node.hasAttribute("data-composer-placeholder"))
			);
			const last = nodes.at(-1);
			for (const node of nodes.reverse()) range.insertNode(node);
			if (last) range.setStartAfter(last);
			range.collapse(true);
			selection.removeAllRanges();
			selection.addRange(range);
		} else {
			insertPlainText(target, event.clipboardData.getData("text/plain"));
		}
		this.publish();
	}

	handleDrop(event: DragEvent): void {
		const target = event.currentTarget;
		if (
			event.defaultPrevented ||
			!(target instanceof HTMLElement) ||
			this.isTextarea ||
			!event.dataTransfer
		) {
			return;
		}
		event.preventDefault();
		if (this.disabled || this.readOnly || this.isComposing) return;
		const text = event.dataTransfer.getData("text/plain");
		if (!text) return;

		const documentWithCaret = document as Document & {
			caretPositionFromPoint?: (
				x: number,
				y: number
			) => { offsetNode: Node; offset: number } | null;
			caretRangeFromPoint?: (x: number, y: number) => Range | null;
		};
		const position = documentWithCaret.caretPositionFromPoint?.(event.clientX, event.clientY);
		const range = documentWithCaret.caretRangeFromPoint?.(event.clientX, event.clientY);
		const node = position?.offsetNode ?? range?.startContainer;
		const offset = position?.offset ?? range?.startOffset;
		if (!node || offset === undefined || !target.contains(node)) return;

		const token = (node instanceof Element ? node : node.parentElement)?.closest(
			"[data-composer-token]"
		);
		if (token) {
			const afterToken = document.createRange();
			afterToken.setStartAfter(token);
			afterToken.collapse(true);
			const selection = window.getSelection();
			selection?.removeAllRanges();
			selection?.addRange(afterToken);
		} else {
			window.getSelection()?.collapse(node, offset);
		}
		target.focus({ preventScroll: true });
		this.#pendingInput = { type: "drop", selection: readSelection(target) };
		insertPlainText(target, text);
		this.publish();
	}

	measureLayout(): void {
		if (typeof window === "undefined") return;
		const scroll = this.scrollElement;
		const input = this.inputElement;
		const frame = this.rootElement;
		if (!scroll || !input) return;

		const style = getComputedStyle(input);
		const lineHeight =
			Number.parseFloat(style.lineHeight) || Number.parseFloat(style.fontSize) * 1.2 || 20;
		const padding =
			(Number.parseFloat(style.paddingTop) || 0) + (Number.parseFloat(style.paddingBottom) || 0);

		scroll.style.setProperty("--composer-line-height", `${lineHeight}px`);
		scroll.style.setProperty("--composer-input-padding", `${padding}px`);

		const controls = frame?.querySelectorAll(
			':scope > [data-slot="composer-actions"] > [data-slot="composer-action-group"]'
		);
		if (frame?.dataset.layout !== "adaptive" || !controls?.length) {
			this.multiline = false;
			frame?.removeAttribute("data-multiline");
			return;
		}

		const minRows = Number.parseFloat(style.getPropertyValue("--composer-min-rows"));
		if (minRows > 1) {
			this.multiline = true;
			frame.toggleAttribute("data-multiline", true);
			return;
		}

		frame.removeAttribute("data-multiline");
		const minHeight = input.style.getPropertyValue("min-height");
		const minHeightPriority = input.style.getPropertyPriority("min-height");
		input.style.setProperty("min-height", "0px", "important");
		const contentHeight = input.scrollHeight;
		if (minHeight) {
			input.style.setProperty("min-height", minHeight, minHeightPriority);
		} else {
			input.style.removeProperty("min-height");
		}
		const isMultiline = contentHeight > lineHeight * 1.5 + padding;
		this.multiline = isMultiline;
		frame.toggleAttribute("data-multiline", isMultiline);
	}

	focusFromFrameEvent(event: MouseEvent, onMouseDown: boolean): void {
		const target = event.target;
		if (
			!(target instanceof Element) ||
			target.closest(
				'button, a, input, textarea, select, [role="button"], [data-slot="composer-input"], [data-slot="composer-popup"]'
			)
		) {
			return;
		}
		if (onMouseDown && event.button === 0) {
			event.preventDefault();
			return;
		}
		if (!onMouseDown && typeof window !== "undefined" && !window.getSelection()?.isCollapsed) {
			return;
		}
		const input = this.inputElement;
		if (!input || this.disabled) return;
		input.focus({ preventScroll: true });
		if (
			this.isTextarea &&
			typeof HTMLTextAreaElement !== "undefined" &&
			input instanceof HTMLTextAreaElement
		) {
			const len = input.value.length;
			input.setSelectionRange(len, len);
		} else if (!this.isTextarea && typeof window !== "undefined") {
			const selection = window.getSelection();
			selection?.selectAllChildren(input);
			selection?.collapseToEnd();
		}
	}
}

export function setComposerState(state: ComposerState): ComposerState {
	return setContext(COMPOSER_CONTEXT_KEY, state);
}

export function getComposerState(): ComposerState | undefined {
	return getContext<ComposerState | undefined>(COMPOSER_CONTEXT_KEY);
}

export function getComposerContext(): ComposerPublicContext {
	const state = getComposerState();
	if (!state) {
		throw new Error("getComposerContext must be used within a Composer.");
	}
	return {
		get value() {
			return state.value;
		},
		get isEmpty() {
			return state.isEmpty;
		},
		get canSubmit() {
			return state.canSubmit;
		},
		get disabled() {
			return state.disabled;
		},
		get readOnly() {
			return state.readOnly;
		},
		get status() {
			return state.status;
		},
		get layout() {
			return state.layout;
		},
		get multiline() {
			return state.multiline;
		},
		submit: state.submit,
		insertTrigger: state.insertTrigger,
		reset: () => state.reset(),
	};
}
