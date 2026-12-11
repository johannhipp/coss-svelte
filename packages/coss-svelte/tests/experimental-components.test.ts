import { fireEvent, render } from "@testing-library/svelte";
import { expect, test } from "vitest";
import SidebarFixture from "./SidebarFixture.svelte";
import ToastFixture from "./ToastFixture.svelte";
import ToastManagerFixture from "./ToastManagerFixture.svelte";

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

test("Toast exposes a dismissible live region", async () => {
	const { getByRole, queryByRole } = render(ToastFixture);
	const toast = getByRole("status");

	expect(toast).toHaveAttribute("aria-live", "polite");
	await fireEvent.click(getByRole("button", { name: "Dismiss notification" }));

	expect(queryByRole("status")).not.toBeInTheDocument();
});

test("ToastProvider renders notifications added through toastManager", async () => {
	const { getByRole, queryByRole } = render(ToastManagerFixture);

	expect(queryByRole("status")).not.toBeInTheDocument();
	await fireEvent.click(getByRole("button", { name: "Default Toast" }));

	expect(getByRole("status")).toHaveTextContent("Event has been created");
	expect(getByRole("status")).toHaveTextContent("Monday, January 3rd at 6:00pm");

	await fireEvent.click(getByRole("button", { name: "Dismiss notification" }));
	expect(queryByRole("status")).not.toBeInTheDocument();
});
