<script lang="ts">
import { Meter as MeterPrimitive } from "bits-ui";
import type { ComponentProps, Snippet } from "svelte";
import { setMeterContext } from "../internal/meter-context.js";
import { clampPercentage } from "../internal/props.js";
import { cn } from "../utils.js";

type Props = Omit<ComponentProps<typeof MeterPrimitive.Root>, "children" | "child"> & {
	value?: number;
	min?: number;
	max?: number;
	label?: string;
	class?: string;
	style?: string;
	children?: Snippet;
};

let {
	ref = $bindable(null),
	class: className = "",
	value = 70,
	min = 0,
	max = 100,
	label = "",
	children,
	style = "",
	...rest
}: Props = $props();

let percentage = $derived(clampPercentage(value, min, max));
let scale = $derived(percentage / 100);
let meterTokens = $derived(`--meter-value: ${percentage}%; --meter-scale: ${scale}`);
let meterStyle = $derived(style ? `${style}; ${meterTokens}` : meterTokens);
let resolvedAriaLabel = $derived(
	rest["aria-label"] ?? (rest["aria-labelledby"] ? undefined : label || "Meter")
);

setMeterContext({
	get value() {
		return value;
	},
	get min() {
		return min;
	},
	get max() {
		return max;
	},
});
</script>

<MeterPrimitive.Root
	bind:ref
	data-slot="meter"
	class={cn(children || label ? "cn-meter-root" : "cn-meter", className)}
	style={meterStyle}
	{value}
	{min}
	{max}
	{...rest}
	aria-label={resolvedAriaLabel}
>
	{#if children}
		{@render children?.()}
		{#if label}
			<span class="cn-meter-label">{label}</span>
		{/if}
	{:else if label}
		<span class="cn-meter-label">{label}</span>
		<span class="cn-meter-track">
			<span class="cn-meter-indicator" style={`transform: scaleX(${scale})`}></span>
		</span>
	{:else}
		<span class="cn-meter-indicator" style={`transform: scaleX(${scale})`}></span>
	{/if}
</MeterPrimitive.Root>
