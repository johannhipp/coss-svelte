<script lang="ts">
import type { HTMLInputAttributes } from "svelte/elements";
import { getFieldContext, mergeFieldIds } from "../internal/field-context.svelte.js";
import { cn } from "../utils.js";

let {
	type = "text",
	value = $bindable(),
	id,
	required,
	disabled,
	"aria-describedby": ariaDescribedBy,
	"aria-invalid": ariaInvalid,
	class: className = "",
	...rest
}: HTMLInputAttributes = $props();
const field = getFieldContext();
let controlId = $derived(id ?? field?.controlId);
let describedBy = $derived(mergeFieldIds(ariaDescribedBy, field?.describedBy));
let isInvalid = $derived(ariaInvalid ?? (field?.invalid ? "true" : undefined));
let dataInvalid = $derived(isInvalid === true || isInvalid === "true" ? "true" : undefined);
</script>

<input
	data-slot="input-group-input"
	id={controlId}
	class={cn("cn-input-group-input", className)}
	{type}
	bind:value
	required={required ?? field?.required}
	disabled={disabled ?? field?.disabled}
	aria-describedby={describedBy}
	aria-invalid={isInvalid}
	data-invalid={dataInvalid}
	{...rest}
/>
