<script lang="ts">
import type { NativeProps } from "../internal/props.js";
import { cn } from "../utils.js";

type Props = NativeProps & { label?: string; decorative?: boolean };

let { label = "Loading", decorative = false, class: className = "", ...rest }: Props = $props();
</script>

{#if decorative || !label}
	<span data-slot="spinner" class={cn("cn-spinner", className)} aria-hidden="true" {...rest}></span>
{:else}
	<span data-slot="spinner" class={cn("cn-spinner", className)} role="status" {...rest}>
		<span class="cn-sr-only">{label}</span>
	</span>
{/if}
