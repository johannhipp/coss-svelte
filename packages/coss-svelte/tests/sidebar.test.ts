import { fireEvent, render, waitFor } from "@testing-library/svelte";
import { afterEach, describe, expect, test, vi } from "vitest";
import SidebarCompleteFixture from "./SidebarCompleteFixture.svelte";
import SidebarConsumerProbe from "./SidebarConsumerProbe.svelte";

const originalMatchMedia = window.matchMedia;

afterEach(() => {
	window.matchMedia = originalMatchMedia;
	// Clear test cookie if written.
	// biome-ignore lint/suspicious/noDocumentCookie: reset test cookie in jsdom
	document.cookie = "sidebar_state=; path=/; max-age=0";
});

describe("Sidebar component suite", () => {
	test("useSidebar throws outside a SidebarProvider", () => {
		expect(() => render(SidebarConsumerProbe)).toThrow(
			"useSidebar must be used within a SidebarProvider."
		);
	});

	test("useSidebar exposes state, persists cookie on change, and triggers onOpenChange", async () => {
		const onOpenChange = vi.fn();
		const { getByTestId } = render(SidebarCompleteFixture, {
			defaultOpen: true,
			cookieName: "sidebar_state",
			onOpenChange,
		});

		expect(getByTestId("sidebar-hook-state")).toHaveTextContent("expanded:true:false:false");

		await fireEvent.click(getByTestId("hook-set-open-false"));

		expect(getByTestId("sidebar-hook-state")).toHaveTextContent("collapsed:false:false:false");
		expect(onOpenChange).toHaveBeenCalledWith(false);
		expect(document.cookie).toContain("sidebar_state=false");
	});

	test("Cmd/Ctrl+B toggles sidebar unless keyboardShortcut is disabled", async () => {
		const onOpenChange = vi.fn();
		const first = render(SidebarCompleteFixture, {
			defaultOpen: true,
			onOpenChange,
		});

		await fireEvent.keyDown(window, { key: "b", ctrlKey: true });
		expect(first.getByTestId("sidebar-hook-state")).toHaveTextContent(
			"collapsed:false:false:false"
		);
		expect(onOpenChange).toHaveBeenCalledWith(false);
		first.unmount();

		const disabledOnChange = vi.fn();
		const second = render(SidebarCompleteFixture, {
			defaultOpen: true,
			keyboardShortcut: false,
			onOpenChange: disabledOnChange,
		});

		await fireEvent.keyDown(window, { key: "b", metaKey: true });
		expect(second.getByTestId("sidebar-hook-state")).toHaveTextContent("expanded:true:false:false");
		expect(disabledOnChange).not.toHaveBeenCalled();
	});

	test("SidebarMenuButton strips tooltip prop and activates tooltip trigger only when collapsed", async () => {
		const { container, getByTestId } = render(SidebarCompleteFixture, {
			defaultOpen: true,
		});

		const expandedButton = getByTestId("nav-dashboard");
		expect(expandedButton).not.toHaveAttribute("tooltip");
		expect(expandedButton).not.toHaveAttribute("data-tooltip-trigger");

		await fireEvent.keyDown(window, { key: "b", ctrlKey: true });

		await waitFor(() => {
			expect(container.querySelector('[data-slot="sidebar"]')).toHaveAttribute(
				"data-state",
				"collapsed"
			);
			const collapsedButton = getByTestId("nav-dashboard");
			expect(collapsedButton).not.toHaveAttribute("tooltip");
			expect(collapsedButton).toHaveAttribute("data-tooltip-trigger");
			const collapsedLink = getByTestId("nav-projects");
			expect(collapsedLink).not.toHaveAttribute("tooltip");
			expect(collapsedLink).toHaveAttribute("data-tooltip-trigger");
		});
	});

	test("collapsible='none' stays expanded even when provider state toggles", async () => {
		const { container } = render(SidebarCompleteFixture, {
			defaultOpen: true,
			collapsible: "none",
		});

		const sidebar = container.querySelector('[data-slot="sidebar"]');
		const trigger = container.querySelector('[data-slot="sidebar-trigger"]') as HTMLElement;
		expect(sidebar).toHaveAttribute("data-state", "expanded");

		await fireEvent.click(trigger);
		expect(sidebar).toHaveAttribute("data-state", "expanded");
	});

	test("mobile breakpoint routes Sidebar into a Sheet toggled by SidebarTrigger", async () => {
		const listeners = new Set<(event: MediaQueryListEvent) => void>();
		window.matchMedia = vi.fn().mockImplementation((query: string) => ({
			matches: true,
			media: query,
			onchange: null,
			addEventListener: (_type: string, cb: (event: MediaQueryListEvent) => void) =>
				listeners.add(cb),
			removeEventListener: (_type: string, cb: (event: MediaQueryListEvent) => void) =>
				listeners.delete(cb),
			addListener: vi.fn(),
			removeListener: vi.fn(),
			dispatchEvent: vi.fn(),
		}));

		const { container, getByTestId } = render(SidebarCompleteFixture, {
			defaultOpen: true,
		});
		const trigger = container.querySelector('[data-slot="sidebar-trigger"]') as HTMLElement;

		await waitFor(() => {
			expect(getByTestId("sidebar-hook-state")).toHaveTextContent("expanded:true:false:true");
			expect(container.querySelector('[data-slot="sidebar-wrapper"]')).toHaveAttribute(
				"data-mobile",
				"true"
			);
		});

		expect(document.querySelector('[data-slot="sidebar"][data-mobile="true"]')).toBeNull();

		await fireEvent.click(trigger);

		await waitFor(() => {
			expect(getByTestId("sidebar-hook-state")).toHaveTextContent("expanded:true:true:true");
			expect(document.querySelector('[data-slot="sidebar"][data-mobile="true"]')).not.toBeNull();
		});
	});

	test("SidebarMenuSkeleton applies custom width token", () => {
		const { getByTestId } = render(SidebarCompleteFixture);
		const skeletonText = getByTestId("skeleton-row").querySelector(
			'[data-sidebar="menu-skeleton-text"]'
		);

		expect(skeletonText).toHaveAttribute("style", "--skeleton-width: 55%;");
	});
});
