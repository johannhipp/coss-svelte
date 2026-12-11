<script lang="ts">
import { Tabs as TabsPrimitive } from "bits-ui";
import type { ComponentProps } from "svelte";
import { cn } from "../utils.js";

type Props = Omit<ComponentProps<typeof TabsPrimitive.List>, "child">;

let { class: className = "", children, ref = $bindable(null), ...rest }: Props = $props();

let indicatorStyle = $state("");
let indicatorReady = $state(false);
let hasActiveTab = $state(false);

function updateIndicator() {
	if (!ref) return;

	const activeTrigger = ref.querySelector<HTMLElement>(
		'[data-state="active"], [data-active], [aria-selected="true"]'
	);
	if (!activeTrigger) {
		hasActiveTab = false;
		indicatorStyle = "";
		return;
	}

	hasActiveTab = true;
	indicatorStyle = [
		`--cn-tabs-indicator-x: ${activeTrigger.offsetLeft}px`,
		`--cn-tabs-indicator-y: ${activeTrigger.offsetTop}px`,
		`--cn-tabs-indicator-width: ${activeTrigger.offsetWidth}px`,
		`--cn-tabs-indicator-height: ${activeTrigger.offsetHeight}px`,
	].join(";");
}

$effect(() => {
	if (!ref) return;

	updateIndicator();
	let readyFrame = requestAnimationFrame(() => {
		readyFrame = requestAnimationFrame(() => {
			indicatorReady = true;
		});
	});

	const resizeObserver =
		typeof ResizeObserver === "undefined" ? null : new ResizeObserver(updateIndicator);

	function observeTriggers() {
		if (!ref || !resizeObserver) return;
		resizeObserver.disconnect();
		resizeObserver.observe(ref);
		for (const trigger of ref.querySelectorAll<HTMLElement>('[data-slot="tabs-trigger"]')) {
			resizeObserver.observe(trigger);
		}
	}

	observeTriggers();

	const mutationObserver = new MutationObserver((mutations) => {
		if (mutations.some((mutation) => mutation.type === "childList")) {
			observeTriggers();
		}
		updateIndicator();
	});
	mutationObserver.observe(ref, {
		attributes: true,
		attributeFilter: ["aria-selected", "data-active", "data-state"],
		childList: true,
		subtree: true,
	});

	return () => {
		cancelAnimationFrame(readyFrame);
		mutationObserver.disconnect();
		resizeObserver?.disconnect();
	};
});
</script>

<TabsPrimitive.List
	bind:ref
	data-slot="tabs-list"
	class={cn("cn-tabs-list", className)}
	{...rest}
>
	{@render children?.()}
	<span
		aria-hidden="true"
		class="cn-tabs-indicator"
		data-ready={indicatorReady && hasActiveTab ? "" : undefined}
		data-slot="tabs-indicator"
		style={indicatorStyle}
	></span>
</TabsPrimitive.List>
