<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import { ComposerState, setComposerState } from "../internal/composer-context.svelte.js";
import {
	type ComposerChangeDetails,
	type ComposerItemValue,
	type ComposerLayout,
	type ComposerQuery,
	type ComposerTrigger,
	type ComposerValue,
	getComposerText,
} from "../internal/composer-document.js";
import { cn } from "../utils.js";

type Props = Omit<HTMLAttributes<HTMLElement>, "children" | "class"> & {
	ref?: HTMLElement | null;
	value?: ComposerValue;
	defaultValue?: ComposerValue;
	triggers?: readonly ComposerTrigger[];
	layout?: ComposerLayout;
	disabled?: boolean;
	readOnly?: boolean;
	submitDisabled?: boolean;
	allowEmpty?: boolean;
	submitOnEnter?: "desktop" | "always" | "never";
	submitOnEmptySuggestions?: boolean;
	name?: string;
	as?: "form" | "div";
	onValueChange?: (value: ComposerValue, details: ComposerChangeDetails) => void;
	onSubmit?: (value: ComposerValue) => void;
	onQueryChange?: (query: ComposerQuery | null) => void;
	onAction?: (item: ComposerItemValue, query: ComposerQuery) => void;
	class?: string;
	children?: Snippet;
};

const emptyValue: ComposerValue = [];

let {
	ref = $bindable(null),
	value = $bindable<ComposerValue | undefined>(undefined),
	defaultValue = emptyValue,
	triggers = [],
	layout = "stacked",
	disabled = false,
	readOnly = false,
	submitDisabled = false,
	allowEmpty = false,
	submitOnEnter = "always",
	submitOnEmptySuggestions = false,
	name,
	as = "form",
	onValueChange,
	onSubmit,
	onQueryChange,
	onAction,
	class: className = "",
	children,
	...rest
}: Props = $props();

// Capture initial defaultValue once for uncontrolled initial state & reset.
// svelte-ignore state_referenced_locally
let internalValue = $state<ComposerValue>(defaultValue);

const composerState = new ComposerState({
	getValue: () => value ?? internalValue,
	setValue: (nextValue) => {
		if (value !== undefined) {
			value = nextValue;
		} else {
			internalValue = nextValue;
		}
	},
	getDefaultValue: () => defaultValue,
	getTriggers: () => triggers,
	getLayout: () => layout,
	getDisabled: () => disabled,
	getReadOnly: () => readOnly,
	getSubmitDisabled: () => submitDisabled,
	getAllowEmpty: () => allowEmpty,
	getSubmitOnEnter: () => submitOnEnter,
	getSubmitOnEmptySuggestions: () => submitOnEmptySuggestions,
	getOnValueChange: () => onValueChange,
	getOnSubmit: () => onSubmit,
	getOnQueryChange: () => onQueryChange,
	getOnAction: () => onAction,
});

setComposerState(composerState);

let rootEl = $state<HTMLElement | null>(null);

$effect(() => {
	composerState.rootElement = rootEl;
	ref = rootEl;
});

$effect(() => {
	if (typeof document === "undefined") return;
	const onSelectionChange = () => composerState.handleSelectionChange();
	document.addEventListener("selectionchange", onSelectionChange);
	return () => document.removeEventListener("selectionchange", onSelectionChange);
});

$effect(() => {
	const element = rootEl;
	if (!element) return;
	const form = element instanceof HTMLFormElement ? element : element.closest("form");
	if (!form) return;
	const handleReset = (event: Event) => {
		queueMicrotask(() => {
			if (!event.defaultPrevented) composerState.reset(defaultValue);
		});
	};
	form.addEventListener("reset", handleReset);
	return () => form.removeEventListener("reset", handleReset);
});

$effect(() => {
	if (
		composerState.activeQuery &&
		(disabled ||
			readOnly ||
			!triggers.some((item) => item.character === composerState.activeQuery?.character))
	) {
		composerState.dismissSuggestions();
	}
});
</script>

{#if as === "div"}
	<div
		bind:this={rootEl}
		{...rest}
		data-slot="composer"
		data-layout={layout}
		data-multiline={composerState.multiline ? "" : undefined}
		data-disabled={composerState.disabled ? "" : undefined}
		data-readonly={composerState.readOnly ? "" : undefined}
		class={cn("cn-composer", className)}
		onmousedown={(event) => {
			if (!event.defaultPrevented) composerState.focusFromFrameEvent(event, true);
		}}
		onclick={(event) => {
			if (!event.defaultPrevented) composerState.focusFromFrameEvent(event, false);
		}}
	>
		{@render children?.()}
		{#if name}
			<input
				type="hidden"
				{name}
				value={getComposerText(composerState.value)}
				disabled={composerState.disabled}
			/>
		{/if}
	</div>
{:else}
	<form
		bind:this={rootEl}
		{...rest}
		data-slot="composer"
		data-layout={layout}
		data-multiline={composerState.multiline ? "" : undefined}
		data-disabled={composerState.disabled ? "" : undefined}
		data-readonly={composerState.readOnly ? "" : undefined}
		class={cn("cn-composer", className)}
		onsubmit={(event) => composerState.handleFormSubmit(event)}
		onmousedown={(event) => {
			if (!event.defaultPrevented) composerState.focusFromFrameEvent(event, true);
		}}
		onclick={(event) => {
			if (!event.defaultPrevented) composerState.focusFromFrameEvent(event, false);
		}}
	>
		{@render children?.()}
		{#if name}
			<input
				type="hidden"
				{name}
				value={getComposerText(composerState.value)}
				disabled={composerState.disabled}
			/>
		{/if}
	</form>
{/if}
