<script lang="ts">
import type { NativeProps } from "../internal/props.js";
import type { ToastAction } from "../toast-manager.js";
import { cn } from "../utils.js";

let {
	title = "Saved",
	description = "",
	open = $bindable(true),
	dismissible = true,
	politeness = "polite",
	action,
	closeLabel = "Dismiss notification",
	ondismiss,
	class: className = "",
	children,
	...rest
}: NativeProps & {
	title?: string;
	description?: string;
	open?: boolean;
	dismissible?: boolean;
	politeness?: "polite" | "assertive";
	action?: ToastAction;
	closeLabel?: string;
	ondismiss?: () => void;
} = $props();

let swipeX = $state(0);
let swipeStartX = 0;
let swipeStartY = 0;
let swipePointerId = $state<number | undefined>(undefined);

function beginSwipe(event: PointerEvent) {
	if (!dismissible || swipePointerId !== undefined || !event.isPrimary || event.button !== 0)
		return;
	if (event.target instanceof Element && event.target.closest("button, a, input, select, textarea"))
		return;
	swipePointerId = event.pointerId;
	swipeStartX = event.clientX;
	swipeStartY = event.clientY;
	try {
		(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
	} catch {
		// Synthetic pointer events used by test harnesses cannot be captured.
	}
}

function moveSwipe(event: PointerEvent) {
	if (event.pointerId !== swipePointerId) return;
	swipeX = event.clientX - swipeStartX;
}

function endSwipe(event: PointerEvent) {
	if (event.pointerId !== swipePointerId) return;
	const deltaX = event.clientX - swipeStartX;
	const deltaY = event.clientY - swipeStartY;
	swipePointerId = undefined;
	if (Math.abs(deltaX) >= 80 && Math.abs(deltaX) > Math.abs(deltaY) * 1.2) {
		dismiss();
	} else {
		swipeX = 0;
	}
}

function cancelSwipe(event: PointerEvent) {
	if (event.pointerId !== swipePointerId) return;
	swipePointerId = undefined;
	swipeX = 0;
}

function dismiss() {
	open = false;
	ondismiss?.();
}
</script>

{#if open}
	<aside
		data-slot="toast"
		data-swiping={swipePointerId !== undefined}
		class={cn("cn-toast", className)}
		role={politeness === "assertive" ? "alert" : "status"}
		aria-live={politeness}
		style:transform={swipeX === 0 ? undefined : `translateX(${swipeX}px)`}
		onpointerdown={beginSwipe}
		onpointermove={moveSwipe}
		onpointerup={endSwipe}
		onpointercancel={cancelSwipe}
		onlostpointercapture={cancelSwipe}
		{...rest}
	>
		<strong>{title}</strong>
		{#if description}
			<p>{description}</p>
		{/if}
		{#if action}
			<button class="cn-toast-action" type="button" onclick={action.onClick}>{action.label}</button>
		{/if}
		{@render children?.()}
		{#if dismissible}
			<button
				class="cn-toast-close"
				type="button"
				aria-label={closeLabel}
				onpointerdown={(event) => event.stopPropagation()}
				onpointerup={(event) => event.stopPropagation()}
				onclick={dismiss}>×</button
			>
		{/if}
	</aside>
{/if}
