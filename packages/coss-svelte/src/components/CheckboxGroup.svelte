<script lang="ts">
import { Checkbox as CheckboxPrimitive } from "bits-ui";
import type { ComponentProps, Snippet } from "svelte";
import { setCheckboxGroupContext } from "../internal/checkbox-group-context.js";
import { cn } from "../utils.js";

type Props = Omit<ComponentProps<typeof CheckboxPrimitive.Group>, "children" | "child" | "name"> & {
	name?: string;
	label?: string;
	children?: Snippet;
};

let {
	ref = $bindable(null),
	value = $bindable([]),
	label = "",
	class: className = "",
	children,
	...rest
}: Props = $props();

setCheckboxGroupContext();
</script>

<CheckboxPrimitive.Group
	bind:ref
	data-slot="checkbox-group"
	class={cn("cn-choice-group", className)}
	bind:value
	{...rest}
>
	{#if label}
		<CheckboxPrimitive.GroupLabel class="cn-choice-label">{label}</CheckboxPrimitive.GroupLabel>
	{/if}
	<div class="cn-choice-stack">
		{@render children?.()}
	</div>
</CheckboxPrimitive.Group>
