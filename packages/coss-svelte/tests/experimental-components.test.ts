import { fireEvent, render, waitFor } from "@testing-library/svelte";
import { expect, test, vi } from "vitest";
import SidebarFixture from "./SidebarFixture.svelte";
import ToastFixture from "./ToastFixture.svelte";
import ToastManagerFixture from "./ToastManagerFixture.svelte";

async function withMockStorage(run: (storage: Storage) => Promise<void>) {
	const originalDescriptor = Object.getOwnPropertyDescriptor(window, "localStorage");
	const values = new Map<string, string>();
	const storage = {
		get length() {
			return values.size;
		},
		clear() {
			values.clear();
		},
		getItem(key: string) {
			return values.get(String(key)) ?? null;
		},
		key(index: number) {
			return [...values.keys()][index] ?? null;
		},
		removeItem(key: string) {
			values.delete(String(key));
		},
		setItem(key: string, value: string) {
			values.set(String(key), String(value));
		},
	} satisfies Storage;
	Object.defineProperty(window, "localStorage", { configurable: true, value: storage });
	try {
		await run(storage);
	} finally {
		if (originalDescriptor) {
			Object.defineProperty(window, "localStorage", originalDescriptor);
		} else {
			Reflect.deleteProperty(window, "localStorage");
		}
	}
}

test("SidebarProvider owns toggle state consumed by Sidebar and SidebarTrigger", async () => {
	const { container, getByRole } = render(SidebarFixture);
	const sidebar = container.querySelector('[data-slot="sidebar"]');
	const trigger = getByRole("button", { name: "Toggle Sidebar" });

	expect(sidebar).toHaveAttribute("data-state", "expanded");
	expect(trigger).toHaveAttribute("aria-expanded", "true");

	await fireEvent.click(trigger);

	expect(sidebar).toHaveAttribute("data-state", "collapsed");
	expect(trigger).toHaveAttribute("aria-expanded", "false");
});

test("SidebarProvider keyboard shortcut toggles outside editable targets only", async () => {
	const { container, getByLabelText } = render(SidebarFixture);
	const sidebar = container.querySelector('[data-slot="sidebar"]');

	await fireEvent.keyDown(window, { key: "b", ctrlKey: true });
	expect(sidebar).toHaveAttribute("data-state", "collapsed");

	await fireEvent.keyDown(getByLabelText("Search"), { key: "b", ctrlKey: true });
	expect(sidebar).toHaveAttribute("data-state", "collapsed");

	await fireEvent.keyDown(getByLabelText("Rich text editor"), { key: "b", metaKey: true });
	expect(sidebar).toHaveAttribute("data-state", "collapsed");

	await fireEvent.keyDown(window, { key: "b", metaKey: true });
	expect(sidebar).toHaveAttribute("data-state", "expanded");
});

test("SidebarProvider optionally restores and persists its open state", async () => {
	await withMockStorage(async (storage) => {
		const storageKey = "coss-svelte-sidebar-persist-test";
		storage.setItem(storageKey, "false");
		const firstRender = render(SidebarFixture, { props: { storageKey, defaultOpen: true } });
		const sidebar = firstRender.container.querySelector('[data-slot="sidebar"]');
		const trigger = firstRender.getByRole("button", { name: "Toggle Sidebar" });

		await waitFor(() => expect(sidebar).toHaveAttribute("data-state", "collapsed"));
		await fireEvent.click(trigger);
		await waitFor(() => expect(storage.getItem(storageKey)).toBe("true"));
		firstRender.unmount();

		const secondRender = render(SidebarFixture, { props: { storageKey, defaultOpen: false } });
		await waitFor(() =>
			expect(secondRender.container.querySelector('[data-slot="sidebar"]')).toHaveAttribute(
				"data-state",
				"expanded"
			)
		);
		secondRender.unmount();
	});
});

test("SidebarProvider restores the selected storage key when its key changes", async () => {
	await withMockStorage(async (storage) => {
		const storageKey = "coss-svelte-sidebar-switch-test";
		storage.setItem(storageKey, "false");
		storage.setItem(`${storageKey}-next`, "true");
		const view = render(SidebarFixture, { props: { storageKey, defaultOpen: true } });
		const sidebar = view.container.querySelector('[data-slot="sidebar"]');

		await waitFor(() => expect(sidebar).toHaveAttribute("data-state", "collapsed"));
		await fireEvent.click(view.getByRole("button", { name: "Switch storage key" }));
		await waitFor(() => expect(sidebar).toHaveAttribute("data-state", "expanded"));
		expect(storage.getItem(`${storageKey}-next`)).toBe("true");
		view.unmount();
	});
});

test("SidebarProvider resets to its default when persisted storage is removed in another tab", async () => {
	await withMockStorage(async (storage) => {
		const storageKey = "coss-svelte-sidebar-storage-removal-test";
		const onOpenChange = vi.fn();
		storage.setItem(storageKey, "true");
		const view = render(SidebarFixture, {
			props: { storageKey, defaultOpen: false, onOpenChange },
		});
		const sidebar = view.container.querySelector('[data-slot="sidebar"]');

		await waitFor(() => expect(sidebar).toHaveAttribute("data-state", "expanded"));
		const storageEvent = new Event("storage");
		Object.defineProperties(storageEvent, {
			key: { value: storageKey },
			newValue: { value: null },
			storageArea: { value: storage },
		});
		window.dispatchEvent(storageEvent);

		await waitFor(() => expect(sidebar).toHaveAttribute("data-state", "collapsed"));
		expect(storage.getItem(storageKey)).toBe("false");
		expect(onOpenChange).toHaveBeenCalledTimes(1);
		expect(onOpenChange).toHaveBeenCalledWith(false);
		view.unmount();
	});
});

test("SidebarProvider remains interactive when localStorage is unavailable", async () => {
	const originalDescriptor = Object.getOwnPropertyDescriptor(window, "localStorage");
	Object.defineProperty(window, "localStorage", { configurable: true, value: undefined });
	try {
		const view = render(SidebarFixture, {
			props: { storageKey: "unavailable-storage", defaultOpen: true },
		});
		const sidebar = view.container.querySelector('[data-slot="sidebar"]');
		await fireEvent.click(view.getByRole("button", { name: "Toggle Sidebar" }));
		expect(sidebar).toHaveAttribute("data-state", "collapsed");
		view.unmount();
	} finally {
		if (originalDescriptor) {
			Object.defineProperty(window, "localStorage", originalDescriptor);
		} else {
			Reflect.deleteProperty(window, "localStorage");
		}
	}
});

test("Toast exposes a dismissible live region", async () => {
	const { getByRole, queryByRole } = render(ToastFixture);
	const toast = getByRole("status");

	expect(toast).toHaveAttribute("aria-live", "polite");
	await fireEvent.click(getByRole("button", { name: "Dismiss notification" }));

	expect(queryByRole("status")).not.toBeInTheDocument();
});

test("Toast swipe capture loss cancels only the active pointer and clears its offset", async () => {
	const { getByRole } = render(ToastFixture);
	const toast = getByRole("status");

	await fireEvent.pointerDown(toast, {
		pointerId: 7,
		pointerType: "touch",
		button: 0,
		isPrimary: true,
		clientX: 100,
		clientY: 20,
	});
	await fireEvent.pointerMove(toast, { pointerId: 7, clientX: 160, clientY: 22 });
	expect(toast).toHaveAttribute("data-swiping", "true");
	expect(toast.style.transform).toBe("translateX(60px)");

	await fireEvent.pointerCancel(toast, { pointerId: 8 });
	expect(toast).toHaveAttribute("data-swiping", "true");

	await fireEvent(
		toast,
		Object.assign(new Event("lostpointercapture", { bubbles: true }), { pointerId: 7 })
	);
	expect(toast).toHaveAttribute("data-swiping", "false");
	expect(toast.style.transform).toBe("");
	await fireEvent.pointerMove(toast, { pointerId: 7, clientX: 220, clientY: 22 });
	await fireEvent.pointerUp(toast, { pointerId: 7, clientX: 220, clientY: 22 });
	expect(toast).toBeInTheDocument();
});

test("ToastProvider renders notifications added through toastManager", async () => {
	const { getByRole, getByTestId, queryByRole } = render(ToastManagerFixture);

	expect(queryByRole("status")).not.toBeInTheDocument();
	expect(getByTestId("toast-action-count")).toHaveTextContent("0");
	await fireEvent.click(getByRole("button", { name: "Default Toast" }));

	expect(getByRole("status")).toHaveTextContent("Event has been created");
	expect(getByRole("status")).toHaveTextContent("Monday, January 3rd at 6:00pm");

	await fireEvent.click(getByRole("button", { name: "Dismiss notification" }));
	expect(queryByRole("status")).not.toBeInTheDocument();

	await fireEvent.click(getByRole("button", { name: "Assertive Toast" }));
	expect(getByRole("alert")).toHaveAttribute("aria-live", "assertive");

	await fireEvent.click(getByRole("button", { name: "Action Toast" }));
	await fireEvent.click(getByRole("button", { name: "Undo" }));
	expect(getByTestId("toast-action-count")).toHaveTextContent("1");
});
