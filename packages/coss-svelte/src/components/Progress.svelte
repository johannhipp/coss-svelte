<script lang="ts">
import { Progress as ProgressPrimitive } from "bits-ui";
import type { ComponentProps, Snippet } from "svelte";
import { clampPercentage } from "../internal/props.js";
import { cn } from "../utils.js";

type Props = Omit<ComponentProps<typeof ProgressPrimitive.Root>, "child" | "children"> & {
	label?: string;
	children?: Snippet;
};

let {
	ref = $bindable(null),
	class: className = "",
	value = 45,
	min = 0,
	max = 100,
	label = "",
	children,
	...rest
}: Props = $props();

let percentage = $derived(clampPercentage(value, min, max));
let scale = $derived(percentage / 100);
let hasLabelOnly = $derived(Boolean(label) && !children);
let resolvedAriaLabel = $derived(
	rest["aria-label"] ?? (rest["aria-labelledby"] ? undefined : label || "Progress")
);
</script>

<ProgressPrimitive.Root
	bind:ref
	data-slot="progress"
	class={cn(hasLabelOnly ? "cn-progress-root" : "cn-progress", className)}
	{value}
	{min}
	{max}
	{...rest}
	aria-label={resolvedAriaLabel}
>
	{#if children}
		{@render children?.()}
		{#if label}
			<span class="cn-progress-label">{label}</span>
		{/if}
	{:else if label}
		<span class="cn-progress-label">{label}</span>
		<span class="cn-progress-track">
			<span class="cn-progress-indicator" style={`transform: scaleX(${scale})`}></span>
		</span>
	{:else}
		<span class="cn-progress-indicator" style={`transform: scaleX(${scale})`}></span>
	{/if}
</ProgressPrimitive.Root>
