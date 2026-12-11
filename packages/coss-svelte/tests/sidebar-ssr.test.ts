import { render } from "svelte/server";
import { describe, expect, test } from "vitest";
import SidebarCompleteFixture from "./SidebarCompleteFixture.svelte";

describe("Sidebar SSR", () => {
	test("[ssr:sidebar] renders expanded and collapsed states deterministically", () => {
		const normalize = (html: string) => html.replace(/bits-(?:s)?\d+/g, "bits-id");
		const expandedFirst = render(SidebarCompleteFixture, { props: { defaultOpen: true } });
		const expandedSecond = render(SidebarCompleteFixture, { props: { defaultOpen: true } });
		const collapsed = render(SidebarCompleteFixture, { props: { defaultOpen: false } });

		expect(normalize(expandedFirst.body)).toBe(normalize(expandedSecond.body));
		expect(expandedFirst.body).toContain('data-slot="sidebar-wrapper"');
		expect(expandedFirst.body).toContain('data-slot="sidebar"');
		expect(expandedFirst.body).toContain('data-slot="sidebar-trigger"');
		expect(collapsed.body).toContain('data-state="collapsed"');
		expect(collapsed.body).toContain("data-tooltip-trigger");
	});
});
