<script lang="ts">
import { untrack } from "svelte";
import { getFieldContext } from "../internal/field-context.svelte.js";
import type { NativeProps } from "../internal/props.js";
import { cn } from "../utils.js";

let {
	required,
	for: htmlFor,
	id,
	class: className = "",
	children,
	...rest
}: NativeProps & {
	required?: boolean;
	for?: string;
} = $props();
const field = getFieldContext();
let labelId = $derived(id ?? field?.labelId);
// Register during initialization so server-rendered controls can reference the label.
// svelte-ignore state_referenced_locally
let unregister = field?.registerLabel(labelId);
$effect(() => {
	const currentId = labelId;
	untrack(() => {
		unregister?.();
		unregister = field?.registerLabel(currentId);
	});
	return () => untrack(() => unregister?.());
});
</script>

<label data-slot="field-label" id={labelId} for={htmlFor ?? field?.controlId} class={cn("cn-field-label", className)} {...rest}>
	<span>{@render children?.()}</span>
	{#if required ?? field?.required}
		<span class="cn-field-required" aria-hidden="true">*</span>
	{/if}
</label>
