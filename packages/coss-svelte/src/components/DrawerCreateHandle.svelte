<script lang="ts">
import { Dialog as DialogPrimitive } from "bits-ui";
import { type ComponentProps, onDestroy } from "svelte";
import { cn } from "../utils.js";

type Props = Omit<ComponentProps<typeof DialogPrimitive.Close>, "child" | "children">;

let {
	ref = $bindable(null),
	class: className = "",
	onpointerdown: userPointerDown,
	onpointermove: userPointerMove,
	onpointerup: userPointerUp,
	onpointercancel: userPointerCancel,
	onlostpointercapture: userLostPointerCapture,
	onclick: userClick,
	...rest
}: Props = $props();

type DragState = {
	pointerId: number;
	popup: HTMLElement;
	startY: number;
	lastY: number;
	lastTime: number;
	lastMovementTime: number;
	velocity: number;
	distance: number;
	moved: boolean;
} | null;

let dragState: DragState = null;
let suppressNextClick = false;

function getPopup(target: EventTarget | null): HTMLElement | null {
	return target instanceof Element
		? target.closest<HTMLElement>('[data-slot="drawer-popup"]')
		: null;
}

function applyDampedOffset(deltaY: number): number {
	if (deltaY >= 0) return deltaY;
	return -Math.min(28, (-deltaY) ** 0.72 * 0.7);
}

function resetDrag(popup: HTMLElement | null): void {
	if (!popup) return;
	popup.removeAttribute("data-dragging");
	popup.style.removeProperty("transform");
}

function capturePointer(target: EventTarget | null, pointerId: number): void {
	try {
		if (target instanceof Element) target.setPointerCapture?.(pointerId);
	} catch {
		// Synthetic pointer events used by test harnesses cannot be captured.
	}
}

function releasePointer(target: EventTarget | null, pointerId: number): void {
	try {
		if (target instanceof Element) target.releasePointerCapture?.(pointerId);
	} catch {
		// Synthetic pointer events used by test harnesses cannot be released.
	}
}

function handlePointerDown(
	event: PointerEvent & { currentTarget: EventTarget & HTMLButtonElement }
): void {
	userPointerDown?.(event);
	if (event.defaultPrevented) return;
	if (dragState || event.isPrimary === false) return;
	if (event.pointerType === "mouse" && event.button !== 0) return;

	const popup = getPopup(event.currentTarget);
	if (!popup) return;

	suppressNextClick = false;
	const now = performance.now();
	dragState = {
		pointerId: event.pointerId,
		popup,
		startY: event.clientY,
		lastY: event.clientY,
		lastTime: now,
		lastMovementTime: now,
		velocity: 0,
		distance: 0,
		moved: false,
	};
	popup.setAttribute("data-dragging", "");
	capturePointer(event.currentTarget, event.pointerId);
	event.preventDefault();
}

function handlePointerMove(
	event: PointerEvent & { currentTarget: EventTarget & HTMLButtonElement }
): void {
	userPointerMove?.(event);
	if (!dragState || event.pointerId !== dragState.pointerId) return;

	updateDrag(event.clientY, performance.now());
}

function updateDrag(clientY: number, now: number): void {
	if (!dragState) return;
	const stepY = clientY - dragState.lastY;
	if (stepY !== 0) {
		dragState.velocity = stepY / Math.max(1, now - dragState.lastTime);
		dragState.lastMovementTime = now;
	}
	dragState.lastY = clientY;
	dragState.lastTime = now;

	const deltaY = clientY - dragState.startY;
	if (Math.abs(deltaY) > 4) dragState.moved = true;
	dragState.distance = Math.max(0, deltaY);
	const visualOffset = applyDampedOffset(deltaY);
	dragState.popup.style.transform = `translateY(${visualOffset}px)`;
}

function handlePointerUp(
	event: PointerEvent & { currentTarget: EventTarget & HTMLButtonElement }
): void {
	userPointerUp?.(event);
	if (!dragState || event.pointerId !== dragState.pointerId) return;

	updateDrag(event.clientY, performance.now());
	const { popup, distance, lastMovementTime, velocity, moved } = dragState;
	dragState = null;
	const recentVelocity = performance.now() - lastMovementTime <= 100 ? velocity : 0;
	const proportionalThreshold = popup.getBoundingClientRect().height * 0.35;
	const shouldClose =
		distance >= 72 ||
		(proportionalThreshold > 0 && distance >= proportionalThreshold) ||
		(distance >= 24 && recentVelocity > 0.11);

	releasePointer(event.currentTarget, event.pointerId);
	resetDrag(popup);

	if (shouldClose) {
		suppressNextClick = false;
		if (event.currentTarget instanceof HTMLElement) event.currentTarget.click();
		event.preventDefault();
		return;
	}

	if (moved) {
		suppressNextClick = true;
	}
}

function handlePointerCancel(
	event: PointerEvent & { currentTarget: EventTarget & HTMLButtonElement }
): void {
	userPointerCancel?.(event);
	if (!dragState || event.pointerId !== dragState.pointerId) return;

	const { popup } = dragState;
	dragState = null;
	// A canceled gesture has no corresponding click to suppress. Leaving this set
	// would eat the next deliberate activation of the close handle.
	suppressNextClick = false;
	releasePointer(event.currentTarget, event.pointerId);
	resetDrag(popup);
}

function handleLostPointerCapture(
	event: PointerEvent & { currentTarget: EventTarget & HTMLButtonElement }
): void {
	userLostPointerCapture?.(event);
	if (!dragState || event.pointerId !== dragState.pointerId) return;

	const { popup } = dragState;
	dragState = null;
	suppressNextClick = false;
	resetDrag(popup);
}

function handleClick(event: MouseEvent & { currentTarget: EventTarget & HTMLButtonElement }): void {
	if (suppressNextClick) {
		suppressNextClick = false;
		event.preventDefault();
		event.stopPropagation();
		return;
	}
	userClick?.(event);
}

onDestroy(() => {
	if (dragState) {
		resetDrag(dragState.popup);
		dragState = null;
	}
});
</script>

<DialogPrimitive.Close
	bind:ref
	data-slot="drawer-create-handle"
	class={cn("cn-drawer-handle", className)}
	aria-label="Close drawer"
	{...rest}
	onpointerdown={handlePointerDown}
	onpointermove={handlePointerMove}
	onpointerup={handlePointerUp}
	onpointercancel={handlePointerCancel}
	onlostpointercapture={handleLostPointerCapture}
	onclick={handleClick}
></DialogPrimitive.Close>
