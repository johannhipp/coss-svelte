<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLFieldsetAttributes } from "svelte/elements";
import { cn } from "../utils.js";

type Props = Omit<HTMLFieldsetAttributes, "children" | "class"> & {
	legend?: string;
	description?: string;
	class?: string;
	children?: Snippet;
};

let { legend = "", description = "", class: className = "", children, ...rest }: Props = $props();
</script>

<fieldset data-slot="fieldset" class={cn("cn-fieldset", className)} {...rest}>
	{#if legend}
		<legend class="cn-fieldset-legend">{legend}</legend>
	{/if}
	{#if description}
		<p class="cn-fieldset-description">{description}</p>
	{/if}
	{@render children?.()}
</fieldset>
