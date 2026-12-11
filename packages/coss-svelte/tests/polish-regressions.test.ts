import { fireEvent, render, waitFor } from "@testing-library/svelte";
import { afterEach, describe, expect, test, vi } from "vitest";
import PolishRegressionsFixture from "./PolishRegressionsFixture.svelte";

describe("Polish regression suite", () => {
	afterEach(() => {
		vi.useRealTimers();
		vi.restoreAllMocks();
	});

	test("Tooltip omits extra wrapper when inside TooltipProvider", () => {
		const { getByTestId } = render(PolishRegressionsFixture, { drawerOpen: false });
		const sharedTrigger = getByTestId("shared-tooltip-trigger");

		expect(sharedTrigger.parentElement?.getAttribute("data-testid")).toBe("tooltip-shared-host");
	});

	test("AccordionContent and CollapsibleContent set inert when closed", () => {
		const { getByTestId } = render(PolishRegressionsFixture, { drawerOpen: false });

		expect(getByTestId("accordion-open-content")).not.toHaveAttribute("inert");
		expect(getByTestId("accordion-closed-content")).toHaveAttribute("inert");
		expect(getByTestId("collapsible-closed-content")).toHaveAttribute("inert");
	});

	test("SidebarMenuButton merges classes cleanly without leaking component-only props", () => {
		const { getByTestId } = render(PolishRegressionsFixture, { drawerOpen: false });
		const btn = getByTestId("sidebar-btn");

		expect(btn).toHaveClass("cn-sidebar-menu-button");
		expect(btn).toHaveClass("custom-sidebar-btn");
		expect(btn).toHaveAttribute("data-active", "true");
		expect(btn).toHaveAttribute("data-size", "lg");
		expect(btn).toHaveAttribute("data-variant", "outline");
		expect(btn).not.toHaveAttribute("isActive");
		expect(btn).not.toHaveAttribute("size");
		expect(btn).not.toHaveAttribute("variant");
	});

	test("DatePicker formats ZonedDateTime in its own timezone instead of UTC", () => {
		const { getByTestId } = render(PolishRegressionsFixture, { drawerOpen: false });
		const wrapper = getByTestId("zoned-date-picker");

		expect(wrapper).toHaveTextContent("July 28, 2026");
	});

	test("Button exposes aria-busy during loading and preserves caller aria-disabled", () => {
		const { getByTestId } = render(PolishRegressionsFixture, { drawerOpen: false });
		const loadingButton = getByTestId("loading-busy-button");
		const disabledButton = getByTestId("caller-disabled-button");

		expect(loadingButton).toHaveAttribute("aria-busy", "true");
		expect(loadingButton.querySelector('[data-slot="button-loading-indicator"]')).toHaveAttribute(
			"aria-hidden",
			"true"
		);
		expect(disabledButton).toHaveAttribute("aria-disabled", "true");
	});

	test("DrawerCreateHandle avoids tiny flick dismissals and cleans up lostpointercapture", async () => {
		const { getByTestId } = render(PolishRegressionsFixture, { drawerOpen: true });
		const popup = await waitFor(() => getByTestId("drag-drawer-popup"));
		const handle = getByTestId("drag-drawer-handle");

		// Drag and cancel via lostpointercapture -> transform and data-dragging reset cleanly.
		await fireEvent.pointerDown(handle, { button: 0, clientY: 100, isPrimary: true, pointerId: 1 });
		await fireEvent.pointerMove(handle, { clientY: 120, isPrimary: true, pointerId: 1 });
		expect(popup).toHaveAttribute("data-dragging", "");
		expect(popup.style.transform).toBe("translateY(20px)");

		await fireEvent(handle, Object.assign(new Event("lostpointercapture"), { pointerId: 1 }));
		expect(popup).not.toHaveAttribute("data-dragging");
		expect(popup.style.transform).toBe("");

		// A fast but tiny movement is incidental noise, not an intentional flick.
		await fireEvent.pointerDown(handle, { button: 0, clientY: 100, isPrimary: true, pointerId: 2 });
		await fireEvent.pointerMove(handle, { clientY: 112, isPrimary: true, pointerId: 2 });
		await fireEvent.pointerUp(handle, { clientY: 112, isPrimary: true, pointerId: 2 });
		expect(document.querySelector('[data-testid="drag-drawer-popup"]')).not.toBeNull();

		// A purposeful fast flick still dismisses below the distance threshold.
		await fireEvent.pointerDown(handle, { button: 0, clientY: 100, isPrimary: true, pointerId: 2 });
		await fireEvent.pointerMove(handle, { clientY: 145, isPrimary: true, pointerId: 2 });
		await fireEvent.pointerUp(handle, { clientY: 145, isPrimary: true, pointerId: 2 });

		await waitFor(() => {
			expect(document.querySelector('[data-testid="drag-drawer-popup"]')).toBeNull();
		});
	});

	test("DrawerCreateHandle detects a quick flick after a long press", async () => {
		const { getByTestId } = render(PolishRegressionsFixture, { drawerOpen: true });
		const handle = getByTestId("drag-drawer-handle");
		const now = vi.spyOn(performance, "now").mockReturnValue(0);

		await fireEvent.pointerDown(handle, { button: 0, clientY: 100, isPrimary: true, pointerId: 3 });
		now.mockReturnValue(1000);
		await fireEvent.pointerMove(handle, { clientY: 100, isPrimary: true, pointerId: 3 });
		now.mockReturnValue(1010);
		await fireEvent.pointerMove(handle, { clientY: 130, isPrimary: true, pointerId: 3 });
		now.mockReturnValue(1011);
		await fireEvent.pointerUp(handle, { clientY: 130, isPrimary: true, pointerId: 3 });

		await waitFor(() => {
			expect(document.querySelector('[data-testid="drag-drawer-popup"]')).toBeNull();
		});
	});

	test("toastManager handles Infinity duration, pause/resume, pauseAll/resumeAll, and closeAll", async () => {
		vi.resetModules();
		vi.useFakeTimers();
		const { toastManager } = await import("../src/toast-manager.js");
		let current: Array<{ id: string; title?: string }> = [];
		const unsubscribe = toastManager.subscribe((toasts) => {
			current = toasts;
		});

		try {
			toastManager.add({ id: "inf", title: "Forever", duration: Number.POSITIVE_INFINITY });
			vi.advanceTimersByTime(60_000);
			expect(current.map((t) => t.id)).toEqual(["inf"]);
			toastManager.closeAll();
			expect(current).toEqual([]);

			toastManager.add({ id: "pausable", title: "Pause me", duration: 1000 });
			vi.advanceTimersByTime(400);
			toastManager.pause("pausable");
			vi.advanceTimersByTime(5000);
			expect(current.map((t) => t.id)).toEqual(["pausable"]);

			toastManager.resume("pausable");
			vi.advanceTimersByTime(599);
			expect(current.map((t) => t.id)).toEqual(["pausable"]);
			vi.advanceTimersByTime(1);
			expect(current).toEqual([]);

			toastManager.add({ id: "a", title: "A", duration: 500 });
			toastManager.add({ id: "b", title: "B", duration: 500 });
			toastManager.pauseAll();
			vi.advanceTimersByTime(2000);
			expect(current).toHaveLength(2);
			toastManager.resumeAll();
			vi.advanceTimersByTime(500);
			expect(current).toEqual([]);
		} finally {
			toastManager.closeAll();
			unsubscribe();
		}
	});
});
