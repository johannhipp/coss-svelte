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
	axis: "x" | "y";
	dismissalSign: 1 | -1;
	startPosition: number;
	startCrossPosition: number;
	lastPosition: number;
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
	const axis = popup.dataset.position === "right" ? "x" : "y";
	const dismissalSign = 1;
	const startPosition = axis === "x" ? event.clientX : event.clientY;
	const startCrossPosition = axis === "x" ? event.clientY : event.clientX;

	suppressNextClick = false;
	const now = performance.now();
	dragState = {
		pointerId: event.pointerId,
		popup,
		axis,
		dismissalSign,
		startPosition,
		startCrossPosition,
		lastPosition: startPosition,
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

	updateDrag(event, performance.now());
}

function updateDrag(event: PointerEvent, now: number): void {
	if (!dragState) return;
	const position = dragState.axis === "x" ? event.clientX : event.clientY;
	const crossPosition = dragState.axis === "x" ? event.clientY : event.clientX;
	const step = (position - dragState.lastPosition) * dragState.dismissalSign;
	if (step !== 0) {
		dragState.velocity = step / Math.max(1, now - dragState.lastTime);
		dragState.lastMovementTime = now;
	}
	dragState.lastPosition = position;
	dragState.lastTime = now;

	const delta = (position - dragState.startPosition) * dragState.dismissalSign;
	if (Math.abs(delta) > 4 || Math.abs(crossPosition - dragState.startCrossPosition) > 4)
		dragState.moved = true;
	dragState.distance = Math.max(0, delta);
	const visualOffset = applyDampedOffset(delta) * dragState.dismissalSign;
	dragState.popup.style.transform = `translate${dragState.axis.toUpperCase()}(${visualOffset}px)`;
}

function handlePointerUp(
	event: PointerEvent & { currentTarget: EventTarget & HTMLButtonElement }
): void {
	userPointerUp?.(event);
	if (!dragState || event.pointerId !== dragState.pointerId) return;

	updateDrag(event, performance.now());
	const { popup, axis, distance, lastMovementTime, velocity, moved } = dragState;
	dragState = null;
	const recentVelocity = performance.now() - lastMovementTime <= 100 ? velocity : 0;
	const bounds = popup.getBoundingClientRect();
	const proportionalThreshold = (axis === "x" ? bounds.width : bounds.height) * 0.35;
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

	const { popup, moved } = dragState;
	dragState = null;
	suppressNextClick = moved;
	releasePointer(event.currentTarget, event.pointerId);
	resetDrag(popup);
}

function handleLostPointerCapture(
	event: PointerEvent & { currentTarget: EventTarget & HTMLButtonElement }
): void {
	userLostPointerCapture?.(event);
	if (!dragState || event.pointerId !== dragState.pointerId) return;

	const { popup, moved } = dragState;
	dragState = null;
	suppressNextClick = moved;
	resetDrag(popup);
}

function handleClick(event: MouseEvent & { currentTarget: EventTarget & HTMLButtonElement }): void {
	if (suppressNextClick) {
		suppressNextClick = false;
		if (event.detail > 0) {
			event.preventDefault();
			event.stopPropagation();
			return;
		}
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
