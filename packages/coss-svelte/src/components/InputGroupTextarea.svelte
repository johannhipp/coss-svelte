<script lang="ts">
import type { HTMLTextareaAttributes } from "svelte/elements";
import { getFieldContext, mergeFieldIds } from "../internal/field-context.svelte.js";
import { cn } from "../utils.js";

let {
	id,
	required,
	disabled,
	"aria-describedby": ariaDescribedBy,
	"aria-invalid": ariaInvalid,
	class: className = "",
	...rest
}: HTMLTextareaAttributes = $props();
const field = getFieldContext();
let controlId = $derived(id ?? field?.controlId);
let describedBy = $derived(mergeFieldIds(ariaDescribedBy, field?.describedBy));
let isInvalid = $derived(ariaInvalid ?? (field?.invalid ? "true" : undefined));
let dataInvalid = $derived(isInvalid === true || isInvalid === "true" ? "true" : undefined);
</script>

<textarea
	data-slot="input-group-textarea"
	id={controlId}
	class={cn("cn-input-group-textarea", className)}
	required={required ?? field?.required}
	disabled={disabled ?? field?.disabled}
	aria-describedby={describedBy}
	aria-invalid={isInvalid}
	data-invalid={dataInvalid}
	{...rest}
></textarea>
