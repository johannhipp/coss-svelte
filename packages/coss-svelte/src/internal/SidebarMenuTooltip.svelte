<script lang="ts">
import { Tooltip as TooltipPrimitive } from "bits-ui";
import type { Snippet } from "svelte";
import TooltipPopup from "../components/TooltipPopup.svelte";
import type { TriggerPropsRecord } from "./props.js";

type Props = {
	tooltip: string;
	side?: "left" | "right";
	trigger: Snippet<[TriggerPropsRecord]>;
};

let { tooltip, side = "right", trigger }: Props = $props();
</script>

<TooltipPrimitive.Root>
	<TooltipPrimitive.Trigger>
		{#snippet child({ props })}
			{@render trigger(props)}
		{/snippet}
	</TooltipPrimitive.Trigger>
	<TooltipPopup {side} align="center">{tooltip}</TooltipPopup>
</TooltipPrimitive.Root>
